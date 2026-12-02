import { useEffect, useRef, useState } from 'react';
import FadeContent from './vendor/react-bits/FadeContent/FadeContent.jsx';
import SpotlightCard from './vendor/react-bits/SpotlightCard/SpotlightCard.jsx';
import frames from './frames.json';
import { version } from '../package.json';
import './style.css';

const repository = 'https://github.com/qing-yi-5427/hu-remote';
const windowsDownload = `${repository}/releases/latest/download/hu-remote.exe`;
const screenshotDirectory = `./screenshots/${version}`;

const connectionImage = {
  image: 'connect.png', width: 1260, height: 870, caption: '「互」的连接首页',
  alt: '「互」的 Windows 连接首页，可选择虚拟屏或 Mac 原屏，地址、账号和密码均为空白',
};

const updateImage = {
  image: 'update.png', width: 1260, height: 870, caption: '从连接首页左下角检查更新',
  alt: '连接首页的更新区域显示当前版本 0.2.13 和检查结果',
};

const modes = [
  {
    id: 'virtual', label: '高性能虚拟屏',
    body: 'Mac 会为这次连接创建独立桌面。默认「清晰优先（自动）」会按 Windows 窗口大小和缩放调整画面。选「固定窗口尺寸」可指定画面区，例如 2560 × 1440 像素，标题栏另算。',
    detail: '支持固定 4K 桌面、全屏和置顶小窗。切换小窗时保留 Mac 端画面。需要配备 Apple 芯片、运行 macOS 14 或更高版本的 Mac。',
    image: 'virtual.png', width: 1680, height: 1080,
    alt: '高性能查看器中展开的工具菜单，包含发送文件、接收文件和剪贴板',
    caption: '虚拟屏查看器 · 会话工具（演示画面）',
  },
  {
    id: 'original', label: 'Mac 原屏',
    body: '选择「使用 Mac 原屏」，在 Windows 上操作 Mac 现有的桌面并保留其分辨率。画面可以适配窗口，也可以按 1∶1 查看并按住 Alt 拖动。',
    detail: '原屏使用 Windows 原生查看器。网络限制了高性能会话时，可从首页选择「兼容连接」。',
    image: 'original.png', width: 1500, height: 975,
    alt: 'Mac 原屏查看器显示「演示 Mac」的项目看板，工具栏上可见「仅查看」和「适应窗口」',
    caption: 'Mac 原屏查看器 · 适应窗口（演示画面）',
  },
];

function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReduced(event.matches);
    setReduced(preference.matches);
    preference.addEventListener('change', onChange);
    return () => preference.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function Download() {
  return <a className="button button-primary" href={windowsDownload}>
    下载 Windows 版<span className="arrow" aria-hidden="true">↓</span>
  </a>;
}

function Wordmark() {
  return <a className="wordmark" href="#top">
    <img className="wordmark-icon" src="./perchdesk.png" width="32" height="32" alt="" />
    <span className="wordmark-name">互</span>
  </a>;
}

function GitHubMark() {
  // GitHub’s official mark-github-24 from Primer Octicons.
  return <svg className="github-mark" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M10.226 17.284c-2.965-.36-5.054-2.493-5.054-5.256 0-1.123.404-2.336 1.078-3.144-.292-.741-.247-2.314.09-2.965.898-.112 2.111.36 2.83 1.01.853-.269 1.752-.404 2.853-.404 1.1 0 1.999.135 2.807.382.696-.629 1.932-1.1 2.83-.988.315.606.36 2.179.067 2.942.72.854 1.101 2 1.101 3.167 0 2.763-2.089 4.852-5.098 5.234.763.494 1.28 1.572 1.28 2.807v2.336c0 .674.561 1.056 1.235.786 4.066-1.55 7.255-5.615 7.255-10.646C23.5 6.188 18.334 1 11.978 1 5.62 1 .5 6.188.5 12.545c0 4.986 3.167 9.12 7.435 10.669.606.225 1.19-.18 1.19-.786V20.63a2.9 2.9 0 0 1-1.078.224c-1.483 0-2.359-.808-2.987-2.313-.247-.607-.517-.966-1.034-1.033-.27-.023-.359-.135-.359-.27 0-.27.45-.471.898-.471.652 0 1.213.404 1.797 1.235.45.651.921.943 1.483.943.561 0 .92-.202 1.437-.719.382-.381.674-.718.944-.943" />
  </svg>;
}

function Screenshot({ image, onPreview, hero = false }) {
  return <button className="shot-button" type="button" aria-label={`放大查看${image.caption}`}
    onClick={(event) => onPreview(image, event.currentTarget)}>
    <img className={hero ? 'hero-shot' : undefined} src={`${screenshotDirectory}/${image.image}`}
      width={image.width} height={image.height} alt={image.alt}
      loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'} />
    <span className="shot-expand" aria-hidden="true">放大 ↗</span>
  </button>;
}

function ImagePreview({ image, onClose }) {
  const ref = useRef(null);
  const closeButton = useRef(null);
  const [actualSize, setActualSize] = useState(false);

  useEffect(() => {
    ref.current.showModal();
    closeButton.current.focus();
  }, []);

  function dismiss() {
    ref.current.close();
    onClose();
  }

  return <dialog ref={ref} className="image-preview" aria-labelledby="preview-title"
    onCancel={(event) => { event.preventDefault(); dismiss(); }}
    onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
    <div className="preview-controls">
      <h2 id="preview-title">{image.caption}</h2>
      <div>
        <button className="button button-secondary" type="button" aria-pressed={actualSize}
          onClick={() => setActualSize((current) => !current)}>原始尺寸</button>
        <button className="button button-secondary" type="button" ref={closeButton}
          onClick={dismiss}>关闭</button>
      </div>
    </div>
    <div className="preview-scroll" role="region" aria-label={actualSize ? '截图区域，可滚动' : '截图区域'} tabIndex={actualSize ? 0 : -1}>
      <img className={actualSize ? 'preview-original' : undefined} src={`${screenshotDirectory}/${image.image}`}
        width={image.width} height={image.height} alt={image.alt} />
    </div>
  </dialog>;
}

function Hero({ onPreview }) {
  const content = <>
    <div className="stage-grid" aria-hidden="true" />
    <div className="stage-orbit" aria-hidden="true" />
    <Screenshot image={connectionImage} onPreview={onPreview} hero />
  </>;
  return <section className="hero layout" aria-labelledby="hero-heading">
    <div className="hero-copy">
      <h1 id="hero-heading">在 Windows 上<em>远程连接 Mac</em></h1>
      <p className="hero-description">用 Mac 自带的屏幕共享，通过「互」在 Windows 上操作 Mac 原屏，或为远程会话开一块虚拟屏。</p>
      <div className="hero-actions">
        <Download />
        <a className="text-action" href="#setup">查看连接步骤<span aria-hidden="true">↘</span></a>
      </div>
      <p className="hero-note">Windows x64 · 单个 EXE，无需安装</p>
    </div>
    <div className="hero-visual">
      <span className="stage-light" aria-hidden="true" />
      <SpotlightCard className="stage" spotlightColor="rgba(162, 197, 255, 0.19)">{content}</SpotlightCard>
    </div>
  </section>;
}

function Modes({ onPreview }) {
  const [index, setIndex] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const tabs = useRef([]);

  useEffect(() => setEnhanced(true), []);

  function onTabKey(event) {
    const keys = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: modes.length - 1 };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setIndex(next);
    tabs.current[next].focus();
  }

  return <section className="section layout" id="modes" aria-labelledby="modes-heading">
    <div className="section-intro">
      <h2 id="modes-heading">虚拟屏和 Mac 原屏</h2>
    </div>
    <div className="mode-shell">
      <div className="mode-tabs" role="tablist" aria-label="查看显示模式" hidden={!enhanced} onKeyDown={onTabKey}>
        {modes.map((entry, i) => <button key={entry.id} ref={(tab) => { tabs.current[i] = tab; }}
          className="mode-tab" type="button" role="tab" id={`tab-${entry.id}`} aria-controls={`panel-${entry.id}`}
          aria-selected={i === index} tabIndex={i === index ? 0 : -1} onClick={() => setIndex(i)}>{entry.label}</button>)}
      </div>
      {modes.map((entry, i) => <div key={entry.id} id={`panel-${entry.id}`} role={enhanced ? 'tabpanel' : undefined}
        aria-labelledby={enhanced ? `tab-${entry.id}` : undefined}
        hidden={enhanced && i !== index} className="mode-panel" tabIndex={enhanced ? 0 : undefined}>
        <div className="mode-copy">
          {!enhanced && <h3>{entry.label}</h3>}
          <p>{entry.body}</p>
          <p className="mode-detail">{entry.detail}</p>
        </div>
        <figure className="mode-image">
          <Screenshot image={entry} onPreview={onPreview} />
          <figcaption>{entry.caption}</figcaption>
        </figure>
      </div>)}
    </div>
  </section>;
}

function Performance({ reduced }) {
  const [position, setPosition] = useState(0);
  const summary = <div className="big-stat"><strong>52.79</strong><span>FPS</span></div>;

  function selectChartSecond(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const index = Math.floor((event.clientX - bounds.left) * frames.length / bounds.width);
    setPosition(Math.max(0, Math.min(frames.length - 1, index)));
  }

  return <section className="section performance" id="performance" aria-labelledby="performance-heading">
    <div className="layout measure-layout">
      <div className="measure-copy">
        <h2 id="performance-heading">4K 屏幕共享实测</h2>
        {reduced ? summary : <FadeContent duration={600} initialOpacity={0.72}>{summary}</FadeContent>}
        <p>12 月 1 日使用 0.2.6 在局域网实测。Mac 以 3840 × 2160、H.264 传输办公滚动画面，连续 30 秒统计 Windows 窗口实际显示的不同源帧。</p>
        <div className="measure-detail">
          <dl><dt>帧间隔 P95</dt><dd>25.0 ms</dd></dl>
          <dl><dt>未观察到的源帧</dt><dd>215 帧</dd></dl>
        </div>
      </div>
      <div className="plot-panel">
        <div className="plot-labels"><div><h3>逐秒可见帧数</h3><p>30 秒办公滚动 · 52–54 帧/秒</p></div>
          <output className="plot-value" htmlFor="seconds">第 {position + 1} 秒 <strong>{frames[position]} 帧</strong></output></div>
        <div className="plot-area" aria-hidden="true">
          <div className="plot-scale"><span>56</span><span>54</span><span>52</span><span>50</span></div>
          <div className="plot-bars" onPointerDown={selectChartSecond}>
            {frames.map((frame, i) => <i key={i} className={i === position ? 'is-selected' : undefined}
              style={{ height: `${(frame - 50) * 100 / 6}%` }} />)}
          </div>
        </div>
        <label className="sr-only" htmlFor="seconds">选择要查看的测试秒数</label>
        <input id="seconds" className="plot-slider" type="range" min="1" max={frames.length} value={position + 1}
          aria-valuetext={`第 ${position + 1} 秒，${frames[position]} 帧`}
          onChange={(event) => setPosition(Number(event.target.value) - 1)} />
        <div className="plot-time" aria-hidden="true"><span>00:01</span><span>00:10</span><span>00:20</span><span>00:30</span></div>
        <details className="measure-note">
          <summary>测试条件与统计口径</summary>
          <p>样本取自 2026 年 12 月 1 日的 4K 虚拟屏会话。Windows 端采集应用的合成窗口，按画面中的 Mac 源帧编号去重。</p>
          <p>共观察到 1,585 个不同源帧，最长更新间隔为 37.5 ms。柱状图覆盖前 30 个完整秒。</p>
          <p><a href={`${repository}/blob/d51170ecda0408f3e9b62865bde0546d19d04e94/qa/hp_presented_office.py`}>查看测试脚本</a></p>
        </details>
      </div>
    </div>
  </section>;
}

function Start() {
  return <section className="section layout start" id="setup" aria-labelledby="setup-heading">
    <h2 id="setup-heading">怎样从 Windows 连接 Mac</h2>
    <ol className="steps">
      <li><div><h3>在 Mac 开启系统自带的屏幕共享</h3><p>打开「系统设置 → 通用 → 共享」，启用「屏幕共享」或已配置的「远程管理」，允许你要使用的账户访问。Mac 端无需安装「互」。</p></div></li>
      <li><div><h3>在 Windows 打开 hu-remote.exe</h3><p>下载单个 EXE，放在固定文件夹后双击。将 Windows 和 Mac 接入同一局域网。</p></div></li>
      <li><div><h3>选择 Mac 并连接</h3><p>点「查找设备」或手动输入 Mac 地址，选择显示方式，再用 Mac 账户登录。保存后，下次可从「已保存」直接连接。</p></div></li>
    </ol>
  </section>;
}

function Tools({ onPreview }) {
  return <section className="section layout tools" id="tools" aria-labelledby="tools-heading">
    <h2 id="tools-heading">传文件和检查更新</h2>
    <div className="tools-grid">
      <div className="tool-copy">
        <article>
          <h3>在 Windows 和 Mac 之间传文件</h3>
          <p>在高级共享会话打开「工具」，选择「发送文件」或「接收文件」。每次可传一个不超过 128 MiB 的普通文件。使用 Mac 原屏时，从查看器工具栏打开「文件工具」。</p>
          <p>会话工具的「剪贴板」支持文字和图片，也可以在文字面板中输入或读取内容。</p>
        </article>
        <article>
          <h3>从首页检查更新</h3>
          <p>在连接首页点「检查更新」。发现新版时点「立即更新」，程序会下载并校验文件，替换后自动重启。</p>
        </article>
      </div>
      <figure className="tool-image">
        <Screenshot image={updateImage} onPreview={onPreview} />
        <figcaption>{updateImage.caption}</figcaption>
      </figure>
    </div>
  </section>;
}

export function App() {
  const reduced = useReducedMotion();
  const [preview, setPreview] = useState(null);
  const previewOpener = useRef(null);

  function openPreview(image, opener) {
    previewOpener.current = opener;
    setPreview(image);
  }

  function closePreview() {
    setPreview(null);
    previewOpener.current?.focus({ preventScroll: true });
    previewOpener.current = null;
  }

  return <>
    <a className="skip" href="#main">跳到正文</a>
    <header className="site-header" id="top">
      <div className="layout site-nav">
        <Wordmark />
        <nav aria-label="页面导航">
          <a href="#setup">连接指南</a><a href="#modes">显示模式</a><a href="#performance">性能实测</a>
          <a className="nav-github" href={repository} aria-label="在 GitHub 查看源码"><GitHubMark /></a>
        </nav>
        <a className="button nav-download" href={windowsDownload}>下载 <span aria-hidden="true">↓</span></a>
      </div>
    </header>
    <main id="main" tabIndex="-1">
      <Hero onPreview={openPreview} />
      <Start />
      <Modes onPreview={openPreview} />
      <Tools onPreview={openPreview} />
      <Performance reduced={reduced} />
      <section className="layout download-wrap" id="download" aria-labelledby="download-heading">
        <div className="download-panel">
          <div><h2 id="download-heading">下载「互」</h2><p>hu-remote.exe · Windows x64</p></div>
          <div className="download-actions"><Download /><a className="button button-secondary" href={repository}><GitHubMark />查看源码</a></div>
        </div>
      </section>
    </main>
    <footer className="layout site-footer">
      <Wordmark />
      <div><a href="./credits.txt">素材与许可</a><a href="#top">返回顶部 ↑</a></div>
    </footer>
    {preview && <ImagePreview image={preview} onClose={closePreview} />}
  </>;
}
