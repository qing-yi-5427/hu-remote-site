import { useEffect, useRef, useState } from 'react';
import FadeContent from './vendor/react-bits/FadeContent/FadeContent.jsx';
import SpotlightCard from './vendor/react-bits/SpotlightCard/SpotlightCard.jsx';
import frames from './frames.json';
import './style.css';

const repository = 'https://github.com/qing-yi-5427/hu-remote';
const windowsDownload = `${repository}/releases/latest/download/hu-remote.exe`;

const connectionImage = {
  image: 'connect.png', width: 1110, height: 795, caption: '「互」的连接首页',
  alt: '「互」的 Windows 连接首页，可选择虚拟屏或 Mac 原屏，地址、账号和密码均为空白',
};

const settingsImage = {
  image: 'settings.png', width: 1110, height: 795, caption: '「互」的设置页',
  alt: '「互」设置页显示当前版本 0.2.4 和检查更新按钮',
};

const modes = [
  {
    id: 'virtual', label: '高性能虚拟屏',
    body: '选择「随窗口创建虚拟屏」，Mac 会创建一块独立显示器，分辨率随 Windows 查看窗口变化。也可选择固定 4K（3840 × 2160），以 60 Hz 为目标。',
    detail: '需要支持高性能屏幕共享的 Apple 芯片 Mac、可达的媒体 UDP 端口，以及 Windows 上的 Microsoft Edge WebView2 Runtime。',
    image: 'virtual.png', width: 1680, height: 1080,
    alt: '「互」的会话设置窗口，包含登录方式、会话与虚拟屏尺寸选项',
    caption: '高级查看器 · 虚拟屏会话设置',
  },
  {
    id: 'original', label: 'Mac 原屏',
    body: '选择「使用 Mac 原屏」，在 Windows 上操作 Mac 现有的桌面并保留其分辨率。画面可以适配窗口，也可以按 1∶1 查看并按住 Alt 拖动。',
    detail: '原屏使用 Windows 原生查看器。网络限制了高性能会话时，可从首页选择「兼容连接」。',
    image: 'original.png', width: 1500, height: 975,
    alt: '「互」的原屏查看器工具栏，显示测试用本机回环地址和合成渐变画面',
    caption: '原生查看器 · 测试画面',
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

function Screenshot({ image, onPreview, hero = false }) {
  return <button className="shot-button" type="button" aria-label={`放大查看${image.caption}`}
    onClick={(event) => onPreview(image, event.currentTarget)}>
    <img className={hero ? 'hero-shot' : undefined} src={`./screenshots/${image.image}`}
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
      <img className={actualSize ? 'preview-original' : undefined} src={`./screenshots/${image.image}`}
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
      <p className="hero-note">Windows x64 · 0.2.4 · 单个 EXE，无需安装</p>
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
  const summary = <div className="big-stat"><strong>59.62</strong><span>FPS</span></div>;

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
        <p>0.2.0 Windows x64 局域网实机样本。Mac 以 3840 × 2160、H.264 输出三分钟合成办公滚动内容，按 Windows 画布上可见的完整画面计数。</p>
        <div className="measure-detail">
          <dl><dt>帧间隔 P95</dt><dd>20.6 ms</dd></dl>
          <dl><dt>未观察到的源帧</dt><dd>68 帧</dd></dl>
        </div>
      </div>
      <div className="plot-panel">
        <div className="plot-labels"><div><h3>逐秒可见帧数</h3><p>三分钟办公滚动 · 57–61 帧/秒</p></div>
          <output className="plot-value" htmlFor="seconds">第 {position + 1} 秒 <strong>{frames[position]} 帧</strong></output></div>
        <div className="plot-area" aria-hidden="true">
          <div className="plot-scale"><span>62</span><span>60</span><span>58</span><span>56</span></div>
          <div className="plot-bars" onPointerDown={selectChartSecond}>
            {frames.map((frame, i) => <i key={i} className={i === position ? 'is-selected' : undefined}
              style={{ height: `${(frame - 56) * 100 / 6}%` }} />)}
          </div>
        </div>
        <label className="sr-only" htmlFor="seconds">选择要查看的测试秒数</label>
        <input id="seconds" className="plot-slider" type="range" min="1" max={frames.length} value={position + 1}
          aria-valuetext={`第 ${position + 1} 秒，${frames[position]} 帧`}
          onChange={(event) => setPosition(Number(event.target.value) - 1)} />
        <div className="plot-time" aria-hidden="true"><span>00:01</span><span>01:00</span><span>02:00</span><span>03:00</span></div>
        <details className="measure-note">
          <summary>测试条件与持续运行限制</summary>
          <p>0.2.0 Windows x64 发布版在 Mac 局域网环境中进行了十分钟主动办公测试，平均每秒观察到 59.72 个完整画面，最长画面间隔 40.7 ms。20 次 Mac 选行均确认了视频回显。</p>
          <p>另一轮十分钟无输入测试在末段定格约 12.44 秒，末次采样时 Mac 报告已锁定。</p>
          <p><a href={`${repository}/blob/main/qa/hp_workload.py`}>查看测试脚本</a></p>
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
      <li><div><h3>输入 Mac 地址并连接</h3><p>输入 Mac 的 IP 地址或主机名，以及账户和密码。也可点「查找设备」，从局域网搜索结果中选择，再选虚拟屏或 Mac 原屏。</p></div></li>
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
          <h3>在「设置」检查更新</h3>
          <p>主页「设置」显示当前版本。点「检查更新」，发现新版时选「立即更新」，下载并校验完成后程序会重新启动。首次从 0.2.3 或更早版本升级，请重新下载 EXE。</p>
        </article>
      </div>
      <figure className="tool-image">
        <Screenshot image={settingsImage} onPreview={onPreview} />
        <figcaption>0.2.4 的设置页</figcaption>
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
        <nav aria-label="页面导航"><a href="#setup">连接指南</a><a href="#modes">显示模式</a><a href="#performance">性能实测</a></nav>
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
          <div className="download-actions"><Download /><a className="button button-secondary" href={repository}>查看源码 <span className="arrow" aria-hidden="true">↗</span></a></div>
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
