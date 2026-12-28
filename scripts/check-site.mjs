import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

import { version, site, repo as product, download as exe, androidDownload, checksums } from './metadata.mjs';
import { capture } from '../src/captures.js';
const built = new URL('../dist/index.html', import.meta.url);
const target = process.env.SITE_URL ?? built.href;
const out = new URL('../qa-output/v'+version+'/', import.meta.url);
const html = await readFile(built, 'utf8');
assert.doesNotMatch(html, /<script[^>]+\bsrc=|<link[^>]+rel=["']stylesheet/i);
assert.match(html, /高性能虚拟屏/);
assert.match(html, /随窗口创建虚拟屏/);
assert.ok(html.includes(exe));
const ico = await readFile(new URL('./hu-blue.ico', built));
assert.equal(ico.readUInt16LE(2), 1);
assert.ok(ico.readUInt16LE(4) > 0);
await mkdir(out, { recursive: true });

async function visit(browser, width, height, options = {}) {
  const errors = [];
  const page = await browser.newPage({ viewport: { width, height }, offline: target.startsWith('file:'), ...options });
  page.setDefaultTimeout(9000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.origin !== new URL(target).origin) errors.push('Unexpected third-party request ' + url.origin);
  });
  page.on('response', res => { if (res.status() >= 400) errors.push(res.url() + ' ' + res.status()); });
  page.on('requestfailed', req => errors.push(req.url() + ' ' + req.failure()?.errorText));
  await page.goto(target);
  if (options.javaScriptEnabled !== false) await page.locator('.tour-controls').waitFor();
  page.finish = async () => {
    await page.close();
    assert.deepEqual(errors, []);
  };
  return page;
}

async function layout(page) {
  const report = await page.evaluate(() => {
    const overflows = [...document.querySelectorAll('a,button,summary,h1,h2,.intro p,.pane-info,.tour-controls,.actions,.switcher')].filter(el => {
      if (!el.offsetWidth || !el.checkVisibility()) return false;
      const box = el.getBoundingClientRect();
      return box.left < -1 || box.right > innerWidth+1 || (el.clientWidth > 0 && el.scrollWidth > el.clientWidth+2);
    });
    return {
      width: document.documentElement.scrollWidth,
      overflows: overflows.map(el => el.className || el.tagName),
      missing: [...document.links].filter(a => a.hash && a.getAttribute('href').startsWith('#') && !document.getElementById(a.hash.slice(1))).map(a=>a.hash),
      heading: document.querySelector('h1').innerText.replace(/\s|，/g, ''),
    };
  });
  assert.equal(report.width, page.viewportSize().width);
  assert.deepEqual(report.overflows, []);
  assert.deepEqual(report.missing, []);
  assert.equal(report.heading, '用Windows或Android远程控制Mac');
}

async function home(page) {
  await layout(page);
  assert.match(await page.title(), /互.*Windows.*Android.*Mac/);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), site);
  assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'), site + capture('tablet-home').src);
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.deepEqual(schema.downloadUrl, [exe, androidDownload]);
  assert.equal(schema.softwareVersion, version);
  assert.equal(await page.locator('.quick-download').getAttribute('href'), '#download');
  assert.equal(await page.locator('.download-links a').first().getAttribute('href'), checksums);
  assert.equal(await page.locator('.release').getAttribute('href'), product + '/releases/latest');
  assert.match(await page.locator('.release').innerText(), /Android 图标与四叶键/);
  assert.equal(await page.getByRole('link', { name: '在 GitHub 查看源码' }).getAttribute('href'), product);
  const downloads = page.locator('a[href$="/hu-remote.exe"]');
  assert.deepEqual(await downloads.evaluateAll(links => links.map(a => a.href)), [exe, exe]);
  assert.deepEqual(await page.locator('.android-download').evaluateAll(links => links.map(a => a.href)), [androidDownload, androidDownload]);
  for (const el of [page.locator('h1'), page.locator('.intro .primary')]) {
    const box = await el.boundingBox();
    assert.ok(box && box.y > 0 && box.y + box.height <= page.viewportSize().height);
  }
  // Once the page has loaded, inspect decoded dimensions without queuing a
  // page-script promise (microtasks are suspended in script-disabled Firefox).
  const images = await page.locator('.screen img').evaluateAll(list => list.map(img => ({
    path: img.getAttribute('src'), width: img.naturalWidth, height: img.naturalHeight,
    dw: +img.getAttribute('width'), dh: +img.getAttribute('height'),
  })));
  assert.equal(images.length, 5);
  assert.deepEqual(images.map(i=>i.path), ['screen','tablet-home','original','virtual','connect'].map(name=>capture(name,'./').src));
  for (const { width, height, dw, dh, path } of images) assert.deepEqual([width,height], [dw,dh], path);
  assert.equal(await page.locator('.brand img').count(), 2);
  assert.equal(await page.locator('#setup li').count(), 3);
  assert.match(await page.locator('#setup').innerText(), /屏幕共享[\s\S]*hu-remote.exe[\s\S]*查找设备/);
}

async function screenshot(page, name, fullPage = false) {
  const file = new URL(name + '.png', out);
  await page.screenshot({ path: fileURLToPath(file), fullPage });
}

async function staticPage(browser, engine) {
  const page = await visit(browser, 390, 844, { javaScriptEnabled: false });
  await home(page);
  assert.equal(await page.locator('.tour-controls').isVisible(), false);
  assert.equal(await page.locator('.gesture-choices').isVisible(), false);
  assert.match(await page.locator('.gesture-hint').innerText(), /双指[\s\S]*缩放[\s\S]*切换[\s\S]*调度中心[\s\S]*三指拖移[\s\S]*Esc/);
  assert.equal(await page.locator('.static-slides details').count(), 4);
  await page.locator('.static-slides summary').first().click();
  await page.locator('.static-slides a').first().waitFor();
  await page.locator('#faq summary').first().click();
  assert.ok(await page.locator('#faq details[open] p').isVisible());
  await page.finish();
  console.log(engine, 'static HTML, local assets and downloads OK');
}

async function desktop(browser, engine) {
  const page = await visit(browser, 1440, 900);
  await home(page);
  await page.waitForFunction(() => document.getAnimations().every(a =>
    a.effect?.target?.classList?.contains('intro') !== true || a.playState === 'finished'));
  await screenshot(page, engine + '-desktop');
  if (await page.locator('canvas').isVisible()) {
    await page.mouse.move(1280, 160);
    await page.waitForFunction(() => parseFloat(document.querySelector('.sky').style.getPropertyValue('--x')) > .4);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('canvas').waitFor({state: 'hidden'});
  assert.equal(await page.locator('.key span').first().evaluate(el => el.getAnimations().length), 0);
  // WebKit on Windows skips links during its default Tab traversal.
  if (engine === 'webkit') await page.locator('.skip').focus();
  else await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').innerText(), '跳到正文');
  await page.keyboard.press('Enter');
  await page.locator('main:focus').waitFor();
  await page.locator('.intro a[href="#tour"]').click();
  assert.equal(new URL(page.url()).hash, '#tour');
  await page.getByRole('button', {name:'停止导览'}).waitFor();
  // Advance the slide timer without waiting through the entire presentation.
  for (const name of ['平板', '原屏', '工具', '连接']) {
    await page.locator('.time').evaluate(el => el.getAnimations()[0].finish());
    await page.getByRole('tab', {name, selected:true}).waitFor();
  }
  await page.locator('.time').evaluate(el => el.getAnimations()[0].finish());
  await page.getByRole('button', {name:'播放导览'}).waitFor();
  const tab = page.getByRole('tab',{name:'连接', exact:true});
  await tab.focus();
  await page.keyboard.press('ArrowRight');
  await page.getByRole('tab',{name:'虚拟屏',selected:true}).waitFor();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator(':focus').textContent(), '平板');
  await page.keyboard.press('End');
  await page.locator('#tab-connect:focus').waitFor();
  await page.keyboard.press('Home');
  await page.locator('#tab-screen:focus').waitFor();
  for (const button of await page.getByRole('tab').all()) {
    await button.click();
    const opener = page.locator('.screen a');
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.locator('img').evaluate(img => img.decode());
    assert.equal(await dialog.locator('img').getAttribute('src'), await opener.getAttribute('href'));
    assert.equal(await page.locator(':focus').getAttribute('aria-label'), '关闭');
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    assert.ok(await opener.evaluate(el=>el===document.activeElement));
  }
  const gestures = [
    ['pinch', /网页或 PDF.*连续缩放/, 2], ['scroll', /双指.*右键/, 2],
    ['spaces', /切换/, 3], ['mission', /调度中心/, 3],
    ['drag', /三指拖移.*四指/, 3], ['release', /Esc/, 0],
  ];
  assert.equal(await page.locator('.gesture-choices button').count(), gestures.length);
  for (const [i, [mode, check, count]] of gestures.entries()) {
    const trigger = page.locator('.gesture-choices button').nth(i);
    await trigger.click();
    assert.equal(await trigger.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.keyboard-cover').getAttribute('data-mode'),mode);
    assert.match(await page.locator('.gesture-hint').innerText(),check);
    assert.equal(await page.locator('.gesture-choices [aria-pressed=true]').count(), 1);
    assert.equal(await page.locator('.pad-fingers b').count(), count);
    if (mode === 'pinch') {
      const spread = await page.locator('.pad-fingers b').evaluateAll(els =>
        els.map(el => parseFloat(getComputedStyle(el).getPropertyValue('--spread'))));
      assert.ok(spread[0] < 0 && spread[1] > 0);
    }
  }
  await page.locator('.tablet-demo .image-link').click();
  await page.getByRole('dialog',{name:'键盘与指针'}).waitFor();
  await page.keyboard.press('Escape');
  for (const mode of ['full', 'mini', 'window']) {
    const i = ['window','full','mini'].indexOf(mode);
    await page.locator('.switcher button').nth(i).click();
    assert.equal(await page.locator('.display-art').getAttribute('data-view'), mode);
  }
  const handle = page.getByRole('slider',{name:'演示窗口宽度'});
  await handle.focus();
  await page.keyboard.press('Home');
  assert.equal(await handle.getAttribute('aria-valuenow'),'44');
  await page.keyboard.press('ArrowRight');
  assert.equal(await handle.getAttribute('aria-valuenow'),'46');
  await handle.hover();
  const bounds = await handle.boundingBox();
  await page.mouse.down();
  await page.mouse.move(bounds.x + 150, bounds.y + 80, {steps: 5});
  await page.mouse.up();
  await page.waitForFunction(() => Number(document.querySelector('.resize-handle').getAttribute('aria-valuenow')) > 55);
  await page.getByRole('button',{name:'粘贴'}).click();
  assert.deepEqual(await page.locator('kbd').allTextContents(),['Ctrl','V','⌘','V']);
  await page.getByRole('button',{name:/切换文件传输方向/}).click();
  assert.match(await page.locator('.files').innerText(),/另存到 Windows/);
  await page.locator('#setup .image-link').click();
  await page.getByRole('dialog',{name:'连接', exact:true}).waitFor();
  await page.keyboard.press('Escape');
  const faq = page.locator('#faq');
  for (const summary of await faq.locator('summary').all()) await summary.click();
  assert.equal(await faq.locator('details[open]').count(), 10);
  assert.match(await faq.innerText(), /HEVC 4:4:4（实验）/);
  assert.match(await faq.innerText(), /v0\.2\.6[\s\S]*52\.79/);
  await faq.getByRole('slider').focus();
  await page.keyboard.press('End');
  await page.locator('[aria-valuetext="第 30 秒，52 帧"]').waitFor();
  await page.keyboard.press('Home');
  await page.locator('[aria-valuetext="第 1 秒，53 帧"]').waitFor();
  await page.locator('footer .return').click();
  await page.waitForFunction(()=>scrollY===0);
  for (const width of [1920,1280,1024,900,800,768,720,540,390,360,320]) {
    await page.setViewportSize({width,height:900});
    await layout(page);
  }
  await page.finish();
  console.log(engine, 'tour, preview, keyboard, interactive diagrams, FAQ and responsive layout OK');
}

async function touch(browser, engine) {
  const page = await visit(browser, 390, 844, { isMobile:engine !== 'firefox', hasTouch:true, reducedMotion:'reduce' });
  await home(page);
  await screenshot(page, engine + '-phone');
  await page.locator('.phone-frame .image-link').tap();
  await page.getByRole('dialog',{name:'Android 手机'}).waitFor();
  await page.getByRole('button',{name:'关闭'}).tap();
  await page.locator('.menu-btn').tap();
  await page.getByRole('link',{name:'界面导览',exact:true}).tap();
  assert.equal(await page.locator('.menu-btn').getAttribute('aria-expanded'), 'false');
  await page.locator('.screen .image-link').tap();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button',{name:'原始尺寸'}).tap();
  assert.equal(await dialog.locator('img').evaluate(img=>img.getBoundingClientRect().width),1680);
  await dialog.getByRole('region').evaluate(el=>{el.scrollLeft=330;});
  assert.ok(await dialog.getByRole('region').evaluate(el=>el.scrollLeft>0));
  await dialog.getByRole('button',{name:'适应窗口'}).tap();
  assert.ok((await dialog.locator('img').boundingBox()).width <=390);
  await dialog.getByRole('button',{name:'关闭'}).tap();
  await page.getByRole('tab',{name:'工具'}).tap();
  await page.getByRole('tab',{name:'工具',selected:true}).waitFor();
  await page.setViewportSize({width:320,height:720});
  await page.locator('.menu-btn').tap();
  await page.getByRole('link',{name:'常见问题',exact:true}).tap();
  await page.locator('#performance summary').tap();
  await page.locator('.archive-bars').tap({position:{x:42,y:16}});
  assert.notEqual(await page.locator('#second').getAttribute('aria-valuetext'), '第 1 秒，53 帧');
  await layout(page);
  await page.finish();
  console.log(engine, 'touch navigation and full-size images OK');
}

for (const engine of (process.env.SITE_BROWSERS || 'edge').split(',')) {
  const driver = {edge:chromium, chromium, firefox, webkit}[engine];
  const browser = await driver.launch(engine==='edge' ? {channel:'msedge', args:['--disable-background-networking']} : {});
  try {
    await staticPage(browser, engine);
    await desktop(browser, engine);
    await touch(browser, engine);
  } finally {
    await browser.close();
  }
}
