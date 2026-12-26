import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { head, pageURL, site, version } from './metadata.mjs';
import { renderGuides } from './guides.mjs';

const urls = [];
for (const en of [false,true]) {
  const mode = en ? 'english' : 'production';
  const folder = en ? 'dist/en' : 'dist';
  await build({mode, build:{outDir:folder,copyPublicDir:!en}});
  const temporary = await mkdtemp(join(process.cwd(), 'node_modules', '.hu-render-'));
  try {
    await build({
      mode, configFile: false, plugins: [react()], logLevel: 'warn',
      build: {
        ssr: 'src/prerender.jsx', outDir: temporary,
        rollupOptions: {output:{entryFileNames:'render.mjs'}},
      },
    });
    const {renderPage} = await import(pathToFileURL(join(temporary, 'render.mjs')));
    let html = await readFile(folder + '/index.html','utf8');
    const placeholder = '<div id="root"></div>';
    if (!html.includes(placeholder)) throw new Error('Missing static root');
    if (en) html = html.replace('lang="zh-CN"','lang="en"').replace('href="./hu-blue.ico"','href="../hu-blue.ico"')
      .replaceAll('url(./','url(../');
    const title = en ? 'Hu Remote · Control your Mac from Windows or Android' : '互 Hu Remote · 用 Windows 或 Android 远程控制 Mac 和 Mac mini';
    const description = en
      ? `Hu Remote v${version} brings macOS Screen Sharing to Windows x64 and Android 11+ tablets and phones. Use a 4K virtual display, a keyboard cover or a mouse and trackpad.`
      : `互 v${version} 支持 Windows x64 和 Android 11+ 手机、平板。通过 macOS 屏幕共享远程控制 Mac，支持 4K 虚拟屏、双向文件传输、小米平板键盘盖、触控板手势和外接键鼠。`;
    html = html.replace(/<title>.*?<\/title>/, () => head(en, '', title, description))
      .replace(placeholder, () => '<div id="root">' + renderPage() + '</div>');
    await writeFile(folder + '/index.html', html);
    urls.push(pageURL(en), ...await renderGuides(en,folder));
  } finally {
    await rm(temporary, {recursive:true,force:true});
  }
}
await writeFile('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url=>'  <url><loc>'+url+'</loc></url>'),
  '</urlset>','',
].join('\n'));
if (new URL(site).pathname === '/') {
  await writeFile('dist/CNAME', new URL(site).hostname + '\n');
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: '+site+'sitemap.xml\n');
}
console.log('Built '+urls.length+' discoverable pages at '+site);
