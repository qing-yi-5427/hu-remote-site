import assert from 'node:assert/strict';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { site, pageURL, download, androidDownload, checksums, version, repo } from './metadata.mjs';
import { articles } from './articles.mjs';

const base = new URL(process.env.SITE_URL || new URL('../dist/',import.meta.url));
const latest = repo + '/releases/latest';
const assets = repo + '/releases/download/v' + version;
assert.equal(download, assets + '/hu-remote.exe');
assert.equal(androidDownload, assets + '/hu-android-' + version + '.apk');
assert.equal(checksums, assets + '/SHA256SUMS.txt');
const local = base.protocol === 'file:';
const paths = ['', 'guides/', ...articles.map(a=>'guides/'+a.slug+'/')];
const urls = [false,true].flatMap(en => paths.map(path => pageURL(en,path)));
const sitemap = await readFile('dist/sitemap.xml','utf8');
assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),urls);
if(new URL(site).pathname === '/') {
  assert.equal((await stat('dist/.nojekyll')).isFile(),true);
  assert.equal((await readFile('dist/CNAME','utf8')).trim(),new URL(site).hostname);
  assert.ok((await readFile('dist/robots.txt','utf8')).includes('Sitemap: '+site+'sitemap.xml'));
}
const errors = [];
const browser = await chromium.launch({channel:'msedge', args:['--disable-background-networking']});
const out = new URL('../qa-output/v'+version+'/',import.meta.url);
await mkdir(out, {recursive:true});
const shot = (page,name) => page.screenshot({path:fileURLToPath(new URL(name+'.png',out))});
try {
  const page = await browser.newPage({offline:local,viewport:{width:1280,height:880},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  for(const en of [true,false]) for(const path of paths) {
    const expected = pageURL(en,path);
    const address = new URL(expected.slice(site.length)+(local?'index.html':''),base);
    const html = await readFile('dist/'+expected.slice(site.length)+'index.html','utf8');
    assert.ok(html.includes('<h1') && html.includes('<article') || !path && html.includes('id="hero-title"'));
    const response = await page.goto(address.href);
    assert.ok(local || response.status()===200, address.href);
    if(!path)await page.locator('.tour-controls').waitFor();
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('html').getAttribute('lang'),en?'en':'zh-CN');
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),expected);
    assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'),expected);
    assert.equal(await page.locator('link[hreflang="en"]').getAttribute('href'),pageURL(true,path));
    assert.equal(await page.locator('link[hreflang="zh-Hans"]').getAttribute('href'),pageURL(false,path));
    assert.equal(await page.locator('link[hreflang="x-default"]').getAttribute('href'),pageURL(false,path));
    if (path === 'guides/tablet-trackpad/') {
      const body = await page.locator('article').innerText();
      assert.match(body, en ? /native gestures.*Screen Sharing/ : /屏幕共享发送原生捏合手势/);
      assert.match(body, en ? /red button disconnects/ : /红色退出按钮会直接断开/);
      assert.match(body, en ? /More → Two-finger pinch/ : /更多 → 双指捏合/);
      assert.doesNotMatch(body, /Pinching normally sends zoom shortcuts|捏合默认向 Mac 应用发送缩放快捷键/);
    }
    if (!path) {
      assert.equal(await page.locator('#android .gesture-choices button').count(), 6);
      assert.equal(await page.locator('.keyboard-cover').getAttribute('data-mode'), 'pinch');
      assert.match(await page.locator('.gesture-hint').innerText(), en ? /zoom smoothly/ : /连续缩放/);
    }
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    assert.equal(schema.url,expected);
    const links = await page.locator('a').evaluateAll(aa=>aa.map(a=>a.href));
    assert.deepEqual(links.filter(url=>url.endsWith('.exe')), Array(path ? 1 : 2).fill(download));
    assert.deepEqual(links.filter(url=>url.endsWith('.apk')), Array(path ? 1 : 2).fill(androidDownload));
    assert.deepEqual(links.filter(url=>url.endsWith('/SHA256SUMS.txt')), [checksums]);
    assert.doesNotMatch(html, /-(?:preview|debug)\.apk/i);
    const share = await page.locator('meta[property="og:image"]').getAttribute('content');
    assert.ok(share.startsWith(site) && (await stat('dist/'+share.slice(site.length))).isFile());
    assert.ok((await page.locator('meta[property="og:image:alt"]').getAttribute('content')).length > 8);
    if (!path) {
      assert.deepEqual(schema.downloadUrl, [download,androidDownload]);
      assert.equal(schema.softwareVersion,version);
      assert.deepEqual(schema.operatingSystem,['Windows x64','Android 11+']);
      assert.equal(schema.screenshot.length,4);
      assert.ok(html.includes('href="'+latest+'"'));
      assert.equal(await page.locator('.release').getAttribute('href'), latest);
      assert.match(await page.locator('.release').innerText(), en ? /Android icon and Meta key/ : /Android 图标与四叶键/);
      assert.match(await page.locator('.shortcut').innerText(), en
        ? /Advanced settings → Input and clipboard → Modifier key mapping/
        : /高级设置 → 键鼠与剪贴板 → 修饰键映射/);
      assert.match(await page.locator('.mobile-details').innerText(), en
        ? /Ctrl → Control, Meta → Command and Alt → Option/
        : /Ctrl → ⌃、四叶键 → ⌘、Alt → ⌥/);
    }
    if (path === 'guides/tablet-trackpad/') {
      const guide = await page.locator('article').innerText();
      assert.match(guide, en ? /four rings between Fn and Alt/ : /四叶键（Meta）/);
      assert.match(guide, en ? /Meta\+C/ : /四叶键\+C/);
      assert.doesNotMatch(guide, /Win\+C/);
    }
    const langLink = await page.locator('a.language').evaluate(a=>a.href);
    assert.equal(langLink,new URL(pageURL(!en,path).slice(site.length),base).href);
    for(const link of links){
      if (!link.startsWith(base.href)) {
        assert.match(link,/^https:\/\/(github.com|support.apple.com)\//);
        continue;
      }
      let file = link.slice(base.href.length).split('#')[0];
      if(file===''||file.endsWith('/'))file+='index.html';
      assert.ok((await stat('dist/'+file)).isFile(),link);
    }
    if(en) {
      const body = (await page.locator('body').innerText()).replaceAll('互','').replace('中文','');
      assert.doesNotMatch(body,/[\u4e00-\u9fff]/);
    }
    if(!path&&en){
      await page.getByRole('tab',{name:'Connect'}).click();
      await page.locator('.screen a').click();
      await page.getByRole('button',{name:'Close',exact:true}).click();
      await page.getByRole('button',{name:'Pin',exact:true}).click();
      await page.locator('.display-art[data-view="mini"]').waitFor();
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await page.getByRole('tab',{name:'Virtual'}).click();
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    }
    for(const width of path ? [1280,390,320] : [1440,1024,920,800,761,760,600,470,390,375,360,320]) {
      await page.setViewportSize({width,height:width<761?844:900});
      const bad=await page.evaluate(()=>{
        const items=[...document.querySelectorAll('h1,h2,a,summary,button,.actions,.header-actions,.switcher,.tour-controls,footer nav,.choices')];
        const problems=items.filter(el=>{
          if(!el.offsetWidth||!el.checkVisibility()) return false;
          const rect=el.getBoundingClientRect();
          return rect.left< -1 || rect.right > innerWidth+1 || el.clientWidth>0 && el.scrollWidth>el.clientWidth+2;
        }).map(e=>e.tagName+' '+e.className+' '+e.innerText.slice(0,25));
        if(document.documentElement.scrollWidth>innerWidth) problems.push('document overflow');
        const nav=document.querySelector('.navigation nav');
        if(nav?.offsetWidth&&nav.getBoundingClientRect().right>document.querySelector('.header-actions').getBoundingClientRect().left)problems.push('nav overlap');
        return problems;
      });
      if(bad.length) errors.push([expected,width,bad]);
      if(en&&!path&&[1440,390,320].includes(width) || path==='guides/mac-mini/'&&width===(en?390:1280)) await shot(page,(en?'en':'zh')+(path?'-article-':'-')+width);
    }
    if(path && path!=='guides/') assert.ok(await page.locator('figure img').evaluate(i=>i.naturalWidth>0));
    await page.setViewportSize({width:1280,height:860});
  }
  assert.deepEqual(errors,[]);
  console.log(urls.length+' pages OK: both languages, canonical, hreflang, site map, schema, links, images and responsive layouts');
}finally{await browser.close()}
