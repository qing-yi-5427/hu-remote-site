import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const artifact = new URL('../dist/index.html', import.meta.url);
const screenshots = new URL('../qa-output/', import.meta.url);
const canonical = 'https://qing-yi-5427.github.io/hu-remote-site/';
const repository = 'https://github.com/qing-yi-5427/hu-remote';
const heading = /^在\s*Windows\s*上\s*远程连接\s*Mac$/;
const homePreview = /^放大查看「互」的连接首页$/;
const nativeDownload = /^(?:\/qing-yi-5427\/hu-remote)\/releases\/(?:latest\/download|download\/v\d+\.\d+\.\d+)\/hu-remote\.exe$/;

const html = await readFile(artifact, 'utf8');
assert.doesNotMatch(html, /<script[^>]+\bsrc=/i, 'the local page must inline its script');
assert.doesNotMatch(html, /<link[^>]+rel=["']stylesheet/i, 'the local page must inline its styles');
await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-background-networking'] });

function watch(page) {
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', (request) => {
    if (!request.url().startsWith('file:')) errors.push(`unexpected external request: ${request.url()}`);
  });
  page.on('requestfailed', (request) => errors.push(`${request.failure()?.errorText}: ${request.url()}`));
  return errors;
}

async function capture(page, filename, fullPage = false) {
  await page.screenshot({ path: fileURLToPath(new URL(filename, screenshots)), fullPage });
}

async function verifyLayout(page, viewport) {
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.equal(width, viewport, 'horizontal scrolling detected');
  const image = page.locator('.hero-shot');
  await image.evaluate((element) => element.decode());
  const dimensions = await image.evaluate((element) => ({ actual: [element.naturalWidth, element.naturalHeight],
    declared: [Number(element.getAttribute('width')), Number(element.getAttribute('height'))] }));
  assert.ok(dimensions.actual.every((value) => value > 0));
  assert.deepEqual(dimensions.actual, dimensions.declared);
  const logos = await page.locator('.wordmark-icon').evaluateAll((elements) => Promise.all(elements.map(async (element) => {
    await element.decode();
    return { url: element.src, width: element.naturalWidth, height: element.naturalHeight };
  })));
  assert.equal(logos.length, 2);
  assert.ok(logos.every(({ url, width, height }) => url.startsWith('file:') && width >= 32 && width === height));
  const github = page.getByRole('link', { name: '在 GitHub 查看源码', exact: true });
  assert.equal(await github.getAttribute('href'), repository);
  assert.equal(await github.locator('svg[aria-hidden="true"]').getAttribute('viewBox'), '0 0 24 24');
  const githubBox = await github.boundingBox();
  assert.ok(githubBox && githubBox.width >= 44 && githubBox.height >= 44 &&
    githubBox.x >= 0 && githubBox.x + githubBox.width <= viewport, 'the GitHub link must have a visible touch target');
}

async function verifyMetadata(page) {
  const title = await page.title();
  assert.match(title, /Windows\s*远程连接\s*Mac/);
  assert.match(title, /互/);
  assert.equal(await page.locator('link[rel="canonical"]').count(), 1);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), canonical);
  const favicon = new URL(await page.locator('link[rel="icon"]').evaluate((link) => link.href));
  assert.equal(favicon.protocol, 'file:');
  const icon = await readFile(favicon);
  assert.equal(icon.readUInt16LE(0), 0);
  assert.equal(icon.readUInt16LE(2), 1);
  assert.ok(icon.readUInt16LE(4) > 0);
}

async function verifyGallery(page) {
  const gallery = await page.locator('.shot-button img').evaluateAll((images) =>
    Promise.all(images.map(async (image) => {
      await image.decode();
      return {
        path: image.getAttribute('src'),
        actual: [image.naturalWidth, image.naturalHeight],
        declared: ['width', 'height'].map((name) => Number(image.getAttribute(name))),
      };
    })));
  const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const folder = `./screenshots/${version}/`;
  assert.deepEqual(gallery.map(({ path }) => path).sort(),
    ['connect', 'original', 'update', 'virtual'].map((name) => folder + name + '.png'));
  for (const image of gallery) assert.deepEqual(image.actual, image.declared, image.path);
  const shareImage = await page.locator('meta[property="og:image"]').getAttribute('content');
  assert.equal(shareImage, new URL(folder + 'connect.png', canonical).href);
}

async function verifyLinks(page) {
  const hero = page.getByRole('link', { name: '下载 Windows 版', exact: true }).first();
  const download = new URL(await hero.getAttribute('href'));
  assert.equal(download.origin, 'https://github.com');
  assert.match(download.pathname, nativeDownload, 'download must point to the public GitHub Release EXE');
  assert.equal(download.search + download.hash, '');
  assert.equal(await page.locator('.nav-download').getAttribute('href'), download.href);
  assert.equal(await page.getByRole('link', { name: '查看源码', exact: true }).first().getAttribute('href'), repository);
}

async function verifySetup(page) {
  const setup = page.locator('#setup');
  await setup.getByRole('heading', { name: '怎样从 Windows 连接 Mac', exact: true }).waitFor();
  const steps = await setup.locator('ol > li').allTextContents();
  assert.equal(steps.length, 3);
  assert.match(steps[0], /屏幕共享/);
  assert.match(steps[1], /hu-remote\.exe/i);
  assert.match(steps[2], /查找设备|Mac.*(?:地址|主机名)/);
}

async function captureHero(page, filename) {
  await page.locator('.hero-visual').evaluate(async (element) => {
    await Promise.all(element.getAnimations().map((animation) => animation.finished));
  });
  const halo = page.locator('.stage-light');
  await halo.evaluate((element) => {
    const animation = element.getAnimations()[0];
    if (!animation) throw new Error('missing screen border animation');
    animation.pause();
    animation.currentTime = 1000;
  });
  await capture(page, filename);
  await halo.evaluate((element) => element.getAnimations()[0].finish());
}

async function withoutScripts() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, javaScriptEnabled: false });
  const errors = watch(page);
  await page.goto(artifact.href);
  const title = page.getByRole('heading', { level: 1, name: heading });
  const download = page.getByRole('link', { name: '下载 Windows 版', exact: true }).first();
  await title.waitFor({ state: 'visible' });
  await download.waitFor({ state: 'visible' });
  for (const element of [title, download]) {
    const position = await element.boundingBox();
    assert.ok(position && position.y >= 0 && position.y + position.height <= 844, 'the no-JavaScript first screen is missing content');
    const painted = await element.evaluate((node) => {
      for (let ancestor = node; ancestor; ancestor = ancestor.parentElement) {
        if (Number(getComputedStyle(ancestor).opacity) === 0) return false;
      }
      return true;
    });
    assert.ok(painted, 'the no-JavaScript content is visually hidden');
  }
  await verifyLayout(page, 390);
  await verifyMetadata(page);
  await verifyGallery(page);
  await verifyLinks(page);
  await verifySetup(page);
  await capture(page, 'no-js-home.png');
  assert.deepEqual(errors, []);
  await page.close();
}

async function desktopKeyboard() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1024 } });
  const errors = watch(page);
  await page.goto(artifact.href);
  await page.getByRole('heading', { level: 1, name: heading }).waitFor();
  await verifyLayout(page, 1440);
  await verifyMetadata(page);
  await verifyLinks(page);
  await verifySetup(page);
  const tools = page.locator('#tools');
  assert.match(await tools.textContent(), /传文件/);
  assert.match(await tools.textContent(), /检查更新/);

  const spotlight = page.locator('.stage');
  await spotlight.hover({ position: { x: 48, y: 48 } });
  const x = await spotlight.evaluate((element) => Number.parseFloat(element.style.getPropertyValue('--mouse-x')));
  assert.ok(Math.abs(x - 48) < 1, 'React Bits spotlight did not follow the pointer');
  await page.mouse.move(0, 0);
  await captureHero(page, 'desktop-home.png');

  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent(), '跳到正文');
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#main');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
  await page.locator('.site-nav nav [href="#performance"]').focus();
  await page.keyboard.press('Tab');
  assert.ok(await page.getByRole('link', { name: '在 GitHub 查看源码', exact: true })
    .evaluate((element) => element === document.activeElement && element.matches(':focus-visible')));

  const hero = page.getByRole('button', { name: homePreview });
  await hero.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: /连接首页/ });
  await dialog.waitFor();
  assert.equal(await page.locator(':focus').textContent(), '关闭');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await hero.evaluate((element) => element === document.activeElement), true);
  const update = tools.getByRole('button', { name: /放大查看.*检查更新/ });
  await update.focus();
  await page.keyboard.press('Enter');
  const updatePreview = page.getByRole('dialog', { name: /检查更新/ });
  await updatePreview.getByRole('img').evaluate((element) => element.decode());
  await page.keyboard.press('Escape');
  await updatePreview.waitFor({ state: 'hidden' });
  assert.equal(await update.evaluate((element) => element === document.activeElement), true);

  await page.getByRole('tab', { name: '高性能虚拟屏' }).focus();
  await page.keyboard.press('ArrowRight');
  await page.getByRole('tab', { name: 'Mac 原屏', selected: true }).waitFor();
  assert.equal(await page.locator(':focus').textContent(), 'Mac 原屏');
  await page.getByRole('tabpanel').getByRole('img').evaluate((element) => element.decode());
  await page.keyboard.press('Home');
  await page.getByRole('tab', { name: '高性能虚拟屏', selected: true }).waitFor();
  assert.equal(await page.locator(':focus').textContent(), '高性能虚拟屏');
  await page.getByRole('tabpanel').getByRole('img').evaluate((element) => element.decode());

  const slider = page.getByRole('slider');
  await slider.focus();
  await page.keyboard.press('End');
  await page.locator('[aria-valuetext="第 30 秒，52 帧"]').waitFor();
  await page.keyboard.press('Home');
  await page.locator('[aria-valuetext="第 1 秒，53 帧"]').waitFor();
  await page.locator('.measure-note summary').click();
  const metrics = await page.locator('#performance').textContent();
  assert.match(metrics, /52\.79/);
  assert.equal(await page.locator('.hero-note').innerText(), 'Windows x64 · 单个 EXE，无需安装');
  assert.match(metrics, /1,585/);
  assert.match(metrics, /37\.5/);
  await page.getByRole('link', { name: /连接指南|连接步骤/ }).first().click();
  assert.equal(new URL(page.url()).hash, '#setup');
  await capture(page, 'desktop-page.png', true);
  assert.deepEqual(errors, []);
  await page.close();
}

async function mobileTouch() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = watch(page);
  await page.goto(artifact.href);
  await page.getByRole('heading', { level: 1, name: heading }).waitFor();
  await verifyLayout(page, 390);
  await captureHero(page, 'mobile-home.png');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.stage').evaluate((element) => getComputedStyle(element, '::before').display), 'none');
  assert.equal(await page.locator('.hero-visual').evaluate((element) => getComputedStyle(element).animationDuration), '0s');
  assert.equal(await page.locator('.stage-light').evaluate((element) => getComputedStyle(element).display), 'none');

  const hero = page.getByRole('button', { name: homePreview });
  await hero.tap();
  await page.getByRole('button', { name: '原始尺寸' }).tap();
  const preview = page.getByRole('dialog');
  const zoom = await preview.getByRole('img').evaluate(async (element) => {
    await element.decode();
    return [element.getBoundingClientRect().width, element.naturalWidth];
  });
  assert.ok(zoom[0] > 390);
  assert.equal(zoom[0], zoom[1]);
  await preview.getByRole('region').evaluate((element) => { element.scrollLeft = 390; });
  await capture(page, 'mobile-zoom.png');
  await preview.getByRole('button', { name: '关闭' }).tap();
  await preview.waitFor({ state: 'hidden' });
  assert.equal(await hero.evaluate((element) => element === document.activeElement), true);
  await page.getByRole('tab', { name: 'Mac 原屏' }).tap();
  await page.getByRole('tab', { name: 'Mac 原屏', selected: true }).waitFor();
  await page.locator('.plot-bars').tap({ position: { x: 50, y: 10 } });
  assert.notEqual(await page.getByRole('slider').getAttribute('aria-valuetext'), '第 1 秒，53 帧');
  await capture(page, 'mobile-page.png', true);
  assert.deepEqual(errors, []);
  await page.close();

  const compact = await browser.newPage({ viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const compactErrors = watch(compact);
  await compact.goto(artifact.href);
  await compact.getByRole('heading', { level: 1, name: heading }).waitFor();
  await verifyLayout(compact, 320);
  await capture(compact, 'compact-home.png');
  await compact.getByRole('link', { name: '性能实测' }).tap();
  assert.equal(new URL(compact.url()).hash, '#performance');
  await compact.locator('.measure-note summary').tap();
  await verifyLayout(compact, 320);
  assert.deepEqual(compactErrors, []);
  await compact.close();
}

try {
  await withoutScripts();
  await desktopKeyboard();
  await mobileTouch();
  console.log('Edge passed the no-JavaScript homepage, desktop keyboard, and 320/390px mobile touch checks.');
} finally {
  await browser.close();
}
