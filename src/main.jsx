import { en, root } from './locale.js';
import { useEffect, useRef, useState } from 'react';
import { Download, GitHubMark, Icon, Wordmark, repo } from './ui.jsx';
import { version, checksums } from './releases.js';
import { Android } from './android.jsx';
import { Hero, Preview } from './tour.jsx';
import { Features, Setup, Questions } from './sections.jsx';
import './style.css';

const pages = [
  ['tour', en ? 'Tour' : '界面导览'], ['android', 'Android'], ['features', 'Windows'],
  ['setup', en ? 'Setup' : '连接指南'], ['faq', en ? 'FAQ' : '常见问题'],
];

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const header = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    const sections = pages.map(([id]) => document.getElementById(id));
    function update() {
      header.current.classList.toggle('raised', scrollY > 34);
      const selected = sections.findLast(section => section.getBoundingClientRect().top < 130);
      setActive(selected?.id ?? '');
    }
    update();
    document.addEventListener('scroll', update, { passive: true });
    return () => document.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const outside = e => {
      if (!header.current.contains(e.target)) setOpen(false);
    };
    const escape = e => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return <header ref={header} className="header" data-open={open}
    onClick={e => { if (e.target.closest('a')) setOpen(false); }}>
    <div className="navigation">
      <Wordmark/>
      <button className="menu-btn" ref={trigger} type="button" aria-label={open ? (en ? "Close menu" : '收起导航') : (en ? "Open menu" : '打开导航')}
        aria-controls="navigation-links" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'menu'} size={22}/>
      </button>
      <nav aria-label={en ? "Main navigation" : "页面导航"} id="navigation-links">
        {pages.map(([id, title]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
          {title}
        </a>)}
      </nav>
      <div className="header-actions">
        <a className="language" href={en ? '../' : './en/'} hrefLang={en ? 'zh-Hans' : 'en'} lang={en ? 'zh' : 'en'}>{en ? '中文' : 'EN'}</a>
        <a className="github" href={repo} aria-label={en ? "View source on GitHub" : "在 GitHub 查看源码"}><GitHubMark/></a>
        <a className="quick-download" href="#download"><Icon name="down" size={16}/>{en ? "Download" : "下载"}</a>
      </div>
    </div>
  </header>;
}

function End() {
  return <>
    <section className="finish" id="download" aria-labelledby="download-title">
      <img width="86" height="86" src={root + "hu-blue.png"} alt="" loading="lazy"/>
      <h2 id="download-title">{en ? "Download Hu Remote" : "下载互"} v{version}</h2>
      <p>{en ? "A portable EXE for Windows or an APK for Android phones and tablets." : "Windows 单文件版，双击即用。Android 正式版 APK 适用于手机和平板。"}</p>
      <div className="actions"><Download/><Download android/></div>
      <div className="download-links">
        <a href={checksums}>{en ? "SHA-256 checksums" : "SHA-256 校验值"}<Icon name="down" size={15}/></a>
        <a href={repo}><GitHubMark/>{en ? "Source code" : "查看源码"}</a>
      </div>
    </section>
    <footer className="wrap">
      <Wordmark/>
      <nav aria-label={en ? "More links" : "相关链接"}>
        <a href="./guides/">{en ? 'Guides' : '使用指南'}</a>
        <a href={repo + '/releases'}>{en ? "Changelog" : "更新记录"}</a>
        <a href={repo + '/issues'}>{en ? "Feedback" : "反馈问题"}</a>
        <a href={root + 'credits.txt'}>{en ? "Credits" : "素材与许可"}</a>
        <a className="return" href="#top" aria-label={en ? "Back to top" : "返回顶部"}><Icon name="up" size={18}/></a>
      </nav>
    </footer>
  </>;
}

export function App() {
  const [preview, setPreview] = useState(null);
  const opener = useRef(null);
  function show(item, link) {
    opener.current = link;
    setPreview(item);
  }
  function close() {
    setPreview(null);
    opener.current?.focus({ preventScroll: true });
  }
  return <div id="top">
    <a className="skip" href="#main">{en ? "Skip to content" : "跳到正文"}</a>
    <Header/>
    <main id="main" tabIndex="-1">
      <Hero onPreview={show}/>
      <Android onPreview={show}/>
      <Features/>
      <Setup onPreview={show}/>
      <Questions/>
    </main>
    <End/>
    {preview && <Preview item={preview} onClose={close}/>}
  </div>;
}
