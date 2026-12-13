import { useEffect, useRef, useState } from 'react';
import { Download, GitHubMark, Icon, Wordmark, repo, download } from './ui.jsx';
import { Hero, Preview } from './tour.jsx';
import { Features, Setup, Questions } from './sections.jsx';
import './style.css';

const pages = [
  ['tour', '界面导览'], ['features', '功能亮点'], ['setup', '连接指南'], ['faq', '常见问题'],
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
      <button className="menu-btn" ref={trigger} type="button" aria-label={open ? '收起导航' : '打开导航'}
        aria-controls="navigation-links" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'menu'} size={22}/>
      </button>
      <nav aria-label="页面导航" id="navigation-links">
        {pages.map(([id, title]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
          {title}
        </a>)}
      </nav>
      <div className="header-actions">
        <a className="github" href={repo} aria-label="在 GitHub 查看源码"><GitHubMark/></a>
        <a className="quick-download" href={download}><Icon name="down" size={16}/>下载</a>
      </div>
    </div>
  </header>;
}

function End() {
  return <>
    <section className="finish" id="download" aria-labelledby="download-title">
      <img width="86" height="86" src="./hu-blue.png" alt="" loading="lazy"/>
      <h2 id="download-title">下一次，就在 Windows 上打开 Mac。</h2>
      <p>Windows x64 · hu-remote.exe · 下载即用</p>
      <div className="actions"><Download/><a className="btn glass" href={repo}><GitHubMark/>查看源码</a></div>
    </section>
    <footer className="wrap">
      <Wordmark/>
      <nav aria-label="相关链接">
        <a href={repo + '/releases'}>更新记录</a>
        <a href={repo + '/issues'}>反馈问题</a>
        <a href="./credits.txt">素材与许可</a>
        <a className="return" href="#top" aria-label="返回顶部"><Icon name="up" size={18}/></a>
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
    <a className="skip" href="#main">跳到正文</a>
    <Header/>
    <main id="main" tabIndex="-1">
      <Hero onPreview={show}/>
      <Features/>
      <Setup onPreview={show}/>
      <Questions/>
    </main>
    <End/>
    {preview && <Preview item={preview} onClose={close}/>}
  </div>;
}
