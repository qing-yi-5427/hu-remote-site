import { en, root } from './locale.js';
import { useEffect, useRef, useState } from 'react';
import { version } from '../package.json';
import { Icon, Download, release } from './ui.jsx';
import { Aurora } from './light.jsx';

const slides = [
  {
    name: (en ? "Virtual" : '虚拟屏'), image: 'screen', icon: 'virtual', width: 1680, height: 1080,
    alt: (en ? "Hu Remote showing a virtual Mac display with widgets, a calendar and the Dock on Windows" : '互的高性能虚拟屏窗口，Windows 工具栏下方是带有天气、日历和程序坞的 Mac 演示桌面'),
    title: (en ? "Give your Mac another screen" : '给 Mac 另开一块屏幕'), copy: (en ? "Choose a virtual display that follows the window. Resize it on Windows and the Mac desktop adapts." : '选择「随窗口创建虚拟屏」，远程桌面会跟着 Windows 窗口一起调整。'),
    origin: '100% 0%', zoom: 1.53,
  },
  {
    name: (en ? "Original" : 'Mac 原屏'), image: 'original', icon: 'monitor', width: 1500, height: 975,
    alt: (en ? "The original display viewer with a code editor open on a Mac mini" : '原屏查看器显示 Mac mini 现有桌面和打开的代码编辑器'),
    title: (en ? "Pick up where you left off" : '接着用已经打开的桌面'), copy: (en ? "Keep the resolution and layout of the existing Mac desktop. This also works with Intel Macs." : '选择「使用 Mac 原屏」，保留 Mac 的分辨率和窗口布局，Intel Mac 也能用。'),
    origin: '50% 59%', zoom: 1.38,
  },
  {
    name: (en ? "Tools" : '会话工具'), image: 'virtual', icon: 'tools', width: 1680, height: 1080,
    alt: (en ? "The session tools menu with file transfer, clipboard and diagnostics" : '虚拟屏的工具菜单中有发送文件、接收文件、剪贴板和会话诊断等选项'),
    title: (en ? "Move work between computers" : '在两台电脑之间传内容'), copy: (en ? "Open Tools to send files, share text and images or check network and video diagnostics." : '打开「工具」收发文件、传递文字和图片，或在「会话诊断」里查看画面和网络状态。'),
    origin: '100% 0%', zoom: 1.84,
  },
  {
    name: (en ? "Connect" : '连接首页'), image: 'connect', icon: 'connect', width: 1433, height: 915,
    alt: (en ? "The connection window with saved devices, display options and sign-in fields" : '互的连接首页，左侧为设备列表，右侧可选择显示方式和填写 Mac 登录信息'),
    title: (en ? "Save your Mac once" : '常用的 Mac，保存一次就够了'), copy: (en ? "Save the connection and reopen it from the sidebar. Each Mac keeps its own advanced settings." : '点「保存配置」后，下次从「已保存」打开。互会为每台 Mac 记住各自的高级设置。'),
    origin: '0% 0%', zoom: 1.69,
  },
].map(item => ({ ...item, src: `${root}screenshots/${version}/${item.image}.webp` }));

export const connection = slides.find(slide => slide.image === 'connect');

export function Preview({ item, onClose }) {
  const dialog = useRef(null);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    dialog.current.showModal();
    dialog.current.querySelector('.dismiss').focus({ preventScroll: true });
  }, []);
  const close = () => dialog.current.close();
  return <dialog ref={dialog} className="preview" aria-labelledby="preview-title" onClose={onClose}
    onClick={e => { if (e.target === dialog.current) close(); }}>
    <div className="preview-toolbar">
      <h2 id="preview-title">{item.name}</h2>
      <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
        <Icon name={zoom ? 'expand' : 'zoom'} size={18}/>{zoom ? (en ? "Fit to window" : '适应窗口') : (en ? "Actual size" : '原始尺寸')}
      </button>
      <button type="button" className="dismiss" aria-label={en ? "Close" : "关闭"} onClick={close}><Icon name="close"/></button>
    </div>
    <div className="preview-view" data-zoom={zoom} role="region" aria-label={en ? "Screenshot" : "界面截图"} tabIndex={zoom ? 0 : -1}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <img src={item.src} alt={item.alt} width={item.width} height={item.height}/>
    </div>
  </dialog>;
}

export function ImageLink({ item, onPreview, children, ...props }) {
  return <a className="image-link" href={item.src} aria-label={(en ? `Enlarge ${item.name}` : `放大查看${item.name}`)} {...props}
    onClick={e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onPreview(item, e.currentTarget);
    }}>
    {children}
    <span className="expand"><Icon name="expand" size={17}/></span>
  </a>;
}

export function Hero({ onPreview }) {
  const [enhanced, setEnhanced] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tour = useRef(null);
  const tabs = useRef([]);
  const touch = useRef(null);
  const slide = slides[index];

  useEffect(() => {
    setEnhanced(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false);
    });
    observer.observe(tour.current);
    const pause = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', pause);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', pause);
    };
  }, []);

  // The play button is opt-in. The progress bar and camera share one timeline.
  function select(i) {
    setPlaying(false);
    setIndex(i);
  }
  function next() {
    if (index === slides.length - 1) setPlaying(false);
    else setIndex(index + 1);
  }
  function keys(event) {
    const count = slides.length;
    const i = { ArrowRight: (index+1)%count, ArrowLeft: (index+count-1)%count, Home: 0, End: count-1 }[event.key];
    if (i === undefined) return;
    event.preventDefault();
    select(i);
    tabs.current[i].focus({ preventScroll: true });
  }
  function swipe(e) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) {
      select((index + slides.length - Math.sign(dx)) % slides.length);
    }
  }
  function start() {
    setIndex(0);
    setPlaying(true);
  }

  return <section className="hero" aria-labelledby="hero-title">
    <Aurora/>
    <div className="intro">
      <a className="release" href={release}><i/>{en ? "Latest release" : "最新正式版"}<span/>{en ? "What’s new" : "查看更新"}<Icon name="arrow" size={14}/></a>
      <h1 id="hero-title">{en ? "Your Mac " : <>在 Windows 上<span className="comma">，</span></>}<span className="line">{en ? "on Windows" : "打开 Mac"}</span></h1>
      <p>{en ? "Control a Mac on your local network. " : "一套键鼠，远程控制局域网里的 Mac。"}<span>{en ? "Use a 4K desktop and move files both ways." : "支持 4K 虚拟屏和双向文件传输。"}</span></p>
      <div className="actions">
        <Download/>
        <a href="#tour" className="btn glass" onClick={start}><Icon name="play" size={17}/>{enhanced ? (en ? "Play tour" : '播放导览') : (en ? "Take a tour" : '界面导览')}</a>
      </div>
      <small>Windows x64 <span>·</span>{en ? " Portable " : " 双击即用 "}<span>·</span>{en ? " Nothing to install on Mac" : " Mac 端无需安装"}</small>
    </div>

    <div className="tour" id="tour" ref={tour} tabIndex="-1" role="region" aria-label={en ? "Product tour" : "界面导览"}>
      <div className="frame" onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
        onTouchEnd={swipe} onTouchCancel={() => { touch.current = null; }}>
        <div className="screen" id="current-screen" role={enhanced ? 'tabpanel' : undefined}
          aria-labelledby={enhanced ? `tab-${slide.image}` : undefined}>
          <ImageLink item={slide} onPreview={(item, element) => { setPlaying(false); onPreview(item, element); }}>
            {slides.map((item, i) => <img key={item.image} className={index === i ? 'selected' : undefined}
              aria-hidden={index !== i} src={item.src} width={item.width} height={item.height}
              fetchPriority={i === 0 ? 'high' : 'low'} alt={item.alt} draggable="false"
              data-play={index === i && playing} style={{ transformOrigin: item.origin, '--zoom': item.zoom }}/>)}
          </ImageLink>
          {playing && <div className="time" key={slide.image} onAnimationEnd={next} />}
        </div>
      </div>
      <div className="tour-controls" hidden={!enhanced}>
        <div role="tablist" aria-label={en ? "Choose a screen" : "切换界面"} onKeyDown={keys}>
          {slides.map(({ name, image, icon }, i) => <button key={image} type="button" id={`tab-${image}`}
            ref={el => { tabs.current[i] = el; }} role="tab" aria-controls="current-screen" aria-selected={i === index}
            tabIndex={index === i ? 0 : -1} onClick={() => select(i)}>
            <Icon name={icon} size={18}/>{name}
          </button>)}
        </div>
        <button className="toggle-play" type="button" aria-label={playing ? (en ? "Stop tour" : '停止导览') : (en ? "Play tour" : '播放导览')}
          onClick={() => {
            if (playing) setPlaying(false);
            else if (index === slides.length - 1) start();
            else setPlaying(true);
          }}>
          <Icon name={playing ? 'pause' : 'play'} size={17}/>
        </button>
      </div>
      <p className="caption" aria-live={playing ? 'off' : 'polite'}>
        <strong>{slide.title}</strong> {slide.copy}
      </p>
      <div hidden={enhanced} className="static-slides">
        {slides.slice(1).map(item => <details key={item.image}><summary>{item.name}</summary>
          <p>{item.copy}</p><a href={item.src}>{en ? "View " : "查看"}{item.name}{en ? " screenshot" : "截图"}</a></details>)}
      </div>
      <small className="credit">{en ? "Screenshots show the Chinese interface and a simulated desktop" : "互的界面截图 · 桌面使用模拟内容"}</small>
    </div>
  </section>;
}
