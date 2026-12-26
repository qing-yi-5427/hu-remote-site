import { mkdir, writeFile } from 'node:fs/promises';
import { articles } from './articles.mjs';
import { head, esc, pageURL, download, androidDownload, checksums, repo, version } from './metadata.mjs';
import { capture } from '../src/captures.js';

const apple = {
  'windows-to-mac': 'mh11848', 'screen-sharing': 'mh11848', 'android-to-mac': 'mh11848',
  '4k-retina': 'mchl1883115d', 'mac-mini': 'mchl1883115d',
};

export async function renderGuides(en, folder) {
  const locale = en ? 'en' : 'zh';
  const name = en ? 'Guides' : '使用指南';
  const indexTitle = en ? 'Mac remote desktop guides' : '用 Windows 或 Android 远程控制 Mac';
  const intro = en ? 'Connect from Windows or Android, set up a tablet keyboard cover, tune your display and move files.' : '从手机、平板和电脑连接 Mac，设置键盘盖手势、4K 虚拟屏与文件传输。';
  const urls = [];
  for (const article of [null,...articles]) {
    const path = article ? 'guides/' + article.slug + '/' : 'guides/';
    const home = article ? '../../' : '../';
    const root = (en ? '../' : '') + home;
    const alternate = root + (en ? '' : 'en/') + path;
    const index = article ? '../' : './';
    const [title, summary, ...sections] = article ? article[locale] : [indexTitle,intro];
    const screen = article && capture(article.screen);
    const android = article?.screen.startsWith('tablet-');
    const caption = android ? (en ? 'Android tablet, Chinese UI from a pre-release build' : 'Android 平板发布前测试界面') :
      (en ? 'Windows, Chinese interface and simulated desktop' : 'Windows 界面，桌面内容为模拟数据');
    const imgAlt = article && ({
      'tablet-home': en ? 'Hu Remote on Android with local discovery and Add Mac' : 'Android 版「我的 Mac」页面，可查找设备或手动添加 Mac',
      'tablet-input': en ? 'Trackpad and keyboard settings on an Android tablet' : '平板键盘盖、触控板与外接键盘设置',
      connect: en ? 'Connection window with display and sign-in options' : '连接到 Mac 的显示方式选项与账户输入区',
      original: en ? 'Original display with a code editor' : '原屏查看器与已打开的代码编辑器',
      virtual: en ? 'Tools menu with clipboard, send and receive commands' : '虚拟屏工具中的剪贴板、发送文件和接收文件选项',
      screen: en ? 'Mac desktop in a Windows virtual display session' : 'Windows 远程窗口中的 Mac 虚拟桌面',
    })[article.screen];
    const links = articles.filter(a=>a!==article).map(a=>
      `<li><a href="${index}${a.slug}/"><strong>${esc(a[locale][0])}</strong><span aria-hidden="true">↗</span></a></li>`).join('\n');
    const more = apple[article?.slug];
    const body = !article ? '' : `<figure>
        <a href="${root+screen.src}"><img width="${screen.width}" height="${screen.height}" src="${root+screen.src}" alt="${esc(imgAlt)}"></a>
        <figcaption>${caption} · ${en?'Select to enlarge':'点击放大'}</figcaption>
      </figure>
      ${sections.map(([h,...p],i)=>`<section><h2><span aria-hidden="true">0${i+1}</span>${esc(h)}</h2>${p.map(text=>'<p>'+esc(text)+'</p>').join('')}</section>`).join('\n')}
      <aside><a href="${home}#${android?'android':'tour'}">${en?'Explore the app':'查看应用导览'} ↗</a>
      ${more ? `<a href="https://support.apple.com/${en?'en-us':'zh-cn'}/guide/mac-help/${more}/mac">${en?'Apple’s screen sharing guide':'Apple 屏幕共享说明'} ↗</a>` : `<a href="${repo}#readme">${en?'Project README':'应用说明'} ↗</a>`}</aside>`;
    const html = `<!doctype html><html lang="${en?'en':'zh-CN'}">
    <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#06070c">
    ${head(en,path,title+' · Hu Remote',summary,screen?.src,imgAlt)}
    <link rel="icon" href="${root}hu-blue.ico">
    <link rel="stylesheet" href="${root}reading.css"></head>
    <body>
    <header><a class="brand" href="${home}"><img width="34" height="34" src="${root}hu-blue.png" alt="">互 <span>Hu Remote</span></a>
    <a class="language" href="${alternate}" lang="${en?'zh':'en'}" hreflang="${en?'zh-Hans':'en'}">${en?'中文':'EN'}</a>
    <a class="download" href="${home}#download">${en?'Download':'下载'}</a></header>
    <main>
    <nav aria-label="${en?'Breadcrumb':'页面位置'}"><a href="${home}">Hu Remote</a> / ${article?'<a href="../">'+name+'</a>':name}</nav>
    <article>
      <h1>${esc(title)}</h1><p class="intro">${esc(summary)}</p>
      ${body}
    </article>
    <aside class="downloads" aria-label="${en?'Download':'下载'}"><strong>Hu Remote v${version}</strong>
      <a href="${download}">Windows x64 ↓</a><a href="${androidDownload}">Android 11+ ↓</a>
      <a href="${checksums}">SHA-256 ↗</a>
    </aside>
    ${article?'<h2>'+ (en?'More guides':'其他指南')+'</h2>':''}
    <ul>${links}</ul>
    <footer><a href="${home}">← ${en?'Back to Hu Remote':'返回互的首页'}</a><a href="${repo}/issues">${en?'Feedback':'反馈问题'} ↗</a></footer>
    </main></body></html>`;
    await mkdir(folder+'/'+path,{recursive:true});
    await writeFile(folder+'/'+path+'index.html',html);
    urls.push(pageURL(en,path));
  }
  return urls;
}
