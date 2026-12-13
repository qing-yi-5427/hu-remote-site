import { useState } from 'react';
import { Icon, repo, release } from './ui.jsx';
import { connection, ImageLink } from './tour.jsx';
import frames from './frames.json';
import './sections.css';

const views = [
  ['window', '窗口', 'virtual', '拖动演示窗口的右边缘，试试调整桌面宽度。'],
  ['full', '全屏', 'expand', '按 F11 退出全屏，按 F10 呼出工具栏。'],
  ['mini', '置顶小窗', 'pin', '把远程画面留在角落，随时看一眼 Mac 上的进度。'],
];

const minWidth = 44, maxWidth = 86, windowLeft = 11;

function ResizeHandle({ width, setWidth }) {
  function adjust(value) {
    setWidth(Math.round(Math.min(maxWidth, Math.max(minWidth, value))));
  }
  function onMove(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const bounds = event.currentTarget.parentElement.getBoundingClientRect();
    adjust((event.clientX - bounds.left) * 100 / bounds.width - windowLeft);
  }
  function onKey(event) {
    const values = { Home: minWidth, End: maxWidth, ArrowLeft: width-2, ArrowRight: width+2,
      ArrowDown: width-2, ArrowUp: width+2 };
    if (!Object.hasOwn(values, event.key)) return;
    event.preventDefault();
    adjust(values[event.key]);
  }
  return <div role="slider" tabIndex="0" className="resize-handle" aria-label="演示窗口宽度"
    aria-valuemin={minWidth} aria-valuemax={maxWidth} aria-valuenow={width} aria-valuetext={width + '%'}
    onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
    onPointerMove={onMove} onKeyDown={onKey}>
    <span><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"><path d="m7 7-5 5 5 5M17 7l5 5-5 5M2 12h20"/></svg></span>
  </div>;
}

function DisplayDemo() {
  const [mode, setMode] = useState(0);
  const [width, setWidth] = useState(78);
  return <section className="display wrap" id="features" aria-labelledby="display-title">
    <div className="display-copy">
      <div className="eyebrow" id="modes">高性能虚拟屏</div>
      <h2 id="display-title">窗口多大，<br/><em>桌面就多大。</em></h2>
      <p>拉宽窗口，Mac 桌面跟着变宽。全屏写代码，等编译时切回置顶小窗。</p>
      <div className="switcher" role="group" aria-label="演示窗口模式">
        {views.map(([id, label, icon], i) =>
          <button type="button" key={id} aria-pressed={i === mode} onClick={() => setMode(i)}>
            <Icon name={icon} size={17}/>{label}
          </button>)}
      </div>
      <small className="hint" aria-live="polite">{views[mode][3]}</small>
    </div>
    <div className="display-art" data-view={views[mode][0]} style={{ '--demo-width': width + '%', '--left': windowLeft + '%' }}>
      <div className="pc" role="img" aria-label={`Windows 中的 Mac 桌面，${views[mode][1]}模式示意`}>
        <div className="taskbar">
          <Icon name="windows"/><span>搜索</span><i/><b/><img src="./hu-blue.png" width="22" height="22" loading="lazy" alt=""/>
          <time>09:41</time>
        </div>
        <div className="mac-window">
          <div className="bar">
            <img src="./hu-blue.png" width="16" height="16" alt=""/>互
            <span>•••　工具　　 剪贴板　　 发送文件</span>
            <Icon name="expand"/> <i/> <Icon name="close"/>
          </div>
          <div className="mac-surface">
            <span className="menubar"><b>访达　 文件　 编辑　 显示　 前往</b><time>周三　09:41</time></span>
            <div className="dock-mini"/>
          </div>
        </div>
      </div>
      {mode === 0 && <ResizeHandle width={width} setWidth={setWidth}/>}
    </div>
    <div className="specs">
      <div><h3>4K</h3><p>选择「固定 4K 桌面」，保留 3840 × 2160 的工作区。缩放窗口时，桌面布局不变。</p></div>
      <div><h3>Retina</h3><p>默认按窗口自动调整清晰度，也可以指定 2 倍 Retina 显示，细看文字和图标。</p></div>
      <div><h3>HEVC</h3><p>视频格式选「自动」，通过本机检测后会优先尝试 HEVC，也可手动选择 H.264。</p></div>
    </div>
    <small className="requirements">高性能虚拟屏需要 Apple 芯片和 macOS 14 或更高版本。Intel Mac 可使用原屏。</small>
  </section>;
}

const shortcuts = [['C', '复制'], ['V', '粘贴'], ['Z', '撤销'], ['S', '保存']];

function ShortcutDemo() {
  const [key, setKey] = useState('C');
  return <article className="shortcut pane" onPointerMove={light}>
    <div className="illustration keyboard" key={key} role="img" aria-label={`Ctrl + ${key} 对应 Command + ${key}`}>
      <div className="chord"><kbd>Ctrl</kbd><kbd>{key}</kbd></div>
      <Icon name="right" size={26}/>
      <div className="chord"><kbd>⌘</kbd><kbd>{key}</kbd></div>
    </div>
    <div className="pane-info">
      <h3>按 Ctrl，Mac 收到 ⌘</h3>
      <p>复制、粘贴和保存都用熟悉的快捷键。会话工具里的剪贴板还能在两边传递文字和图片。</p>
      <div className="choices" role="group" aria-label="试试常用快捷键">
        {shortcuts.map(([letter, label]) => <button type="button" key={letter} onClick={() => setKey(letter)}
          aria-pressed={key === letter}>{label}</button>)}
      </div>
    </div>
  </article>;
}

function FileDemo() {
  const [reverse, setReverse] = useState(false);
  return <article className="files pane" onPointerMove={light}>
    <div className="illustration exchange" key={String(reverse)} data-reverse={reverse} aria-hidden="true">
      <div className="folder pc-folder"><Icon name="windows" size={28}/></div>
      <div className="flight"><i/><span className="postcard"/><span className="postcard"/></div>
      <div className="folder mac-folder">
        <svg viewBox="0 0 32 32" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M9 8v4m15-4v4M5 20q11 9 22-1M19 3q-4 6-5 13h4q-1 6 1 12"/>
        </svg>
      </div>
    </div>
    <div className="pane-info">
      <h3>文件，两边都能传</h3>
      <p aria-live="polite">{reverse
        ? '在 Mac 访达里选好文件，打开「接收文件」读取所选路径。接收后点「另存到 Windows」完成保存。'
        : '在虚拟屏点「发送文件」，选好 Mac 上的目标文件夹。一次选中多个文件，互会依次发送。'}</p>
      <button type="button" className="direction" onClick={() => setReverse(!reverse)} title="切换文件传输方向">
        {reverse ? 'Mac' : 'Windows'} <Icon name="right" size={16}/><span className="sr-only">到</span> {reverse ? 'Windows' : 'Mac'}
        <Icon name="swap" size={17}/><span className="sr-only">，切换文件传输方向</span>
      </button>
    </div>
  </article>;
}

function light(event) {
  if (event.pointerType !== 'mouse') return;
  const element = event.currentTarget;
  const rect = element.getBoundingClientRect();
  element.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  element.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

export function Features() {
  return <>
    <DisplayDemo/>
    <section className="wrap tools" id="tools" aria-labelledby="tools-title">
      <div className="eyebrow">跨设备操作</div>
      <h2 id="tools-title">换了电脑，<em>习惯照旧。</em></h2>
      <div className="panes"><ShortcutDemo/><FileDemo/></div>
    </section>
  </>;
}

const steps = [
  ['在 Mac 开启屏幕共享', '打开「系统设置 → 通用 → 共享」，启用「屏幕共享」，允许要登录的 Mac 账户访问。'],
  ['在 Windows 找到 Mac', '两台电脑接入同一局域网。双击 hu-remote.exe，点「查找设备」选择 Mac，也可以输入地址或主机名。'],
  ['选择屏幕，登录 Mac', '选择虚拟屏或 Mac 原屏，输入 Mac 账户和密码，点「连接」。保存配置后，下次可从左侧直接打开。'],
];

export function Setup({ onPreview }) {
  return <section className="guide wrap" id="setup" aria-labelledby="setup-title">
    <div className="eyebrow">连接指南</div>
    <h2 id="setup-title">第一次连接，<em>只需三步。</em></h2>
    <div className="guide-layout">
      <div className="guide-picture">
        <ImageLink item={connection} onPreview={onPreview}>
          <img src={connection.src} width={connection.width} height={connection.height} alt={connection.alt} loading="lazy"/>
        </ImageLink>
      </div>
      <ol>{steps.map(([heading, body], i) => <li key={heading}>
        <span aria-hidden="true">{i+1}</span><div><h3>{heading}</h3><p>{body}</p></div>
      </li>)}</ol>
    </div>
  </section>;
}

function Archive() {
  const [second, setSecond] = useState(1);
  return <div className="archive">
    <p>2026 年 12 月 1 日，互 v0.2.6 在局域网以 H.264 传输 4K 虚拟屏的办公滚动画面，Windows 窗口平均每秒显示 52.79 个不同源帧。帧间隔 P95 为 25.0 毫秒。这组数据只代表当时的测试环境。</p>
    <figure>
      <figcaption>前 30 秒的逐秒可见帧数 <output htmlFor="second">第 {second} 秒 · {frames[second-1]} 帧</output></figcaption>
      <div className="archive-bars" aria-hidden="true" onPointerDown={e => {
        const rect = e.currentTarget.getBoundingClientRect();
        setSecond(Math.max(1, Math.min(frames.length, 1 + Math.floor((e.clientX - rect.x)/rect.width*frames.length))));
      }}>
        {frames.map((n,i) => <i key={i} data-current={i+1 === second} style={{height: (n-50)*23 + '%'}}/>)}
      </div>
      <input type="range" id="second" min="1" max={frames.length} value={second} aria-label="查看每秒帧数"
        aria-valuetext={`第 ${second} 秒，${frames[second-1]} 帧`} onChange={e => setSecond(+e.target.value)}/>
      <small>纵轴从 50 帧起，按 Windows 合成窗口中的源帧编号去重。<a href={repo + '/blob/d51170ecda0408f3e9b62865bde0546d19d04e94/qa/hp_presented_office.py'}>测试脚本 ↗</a></small>
    </figure>
  </div>;
}

const questions = [
  ['Mac 上需要安装什么？', '无需另装软件。打开系统自带的「屏幕共享」即可。如果 Mac 已启用「远程管理」，请确认你的账户有控制权限。'],
  ['应该选虚拟屏还是 Mac 原屏？', '想接着操作 Mac 显示器上的现有窗口，或者使用 Intel Mac，选「使用 Mac 原屏」。想让工作区跟随 Windows 窗口调整，选「随窗口创建虚拟屏」，需要运行 macOS 14 或更高版本的 Apple 芯片 Mac。也可以选「固定窗口尺寸」指定画面区域大小，例如 2560 × 1440 像素，标题栏另算。'],
  ['局域网里找不到 Mac 怎么办？', '确认两台设备在同一局域网、Mac 处于唤醒状态，且已允许你的账户共享屏幕。也可以在连接首页手动输入 Mac 的局域网 IP 地址或主机名。首次连接时请在可信网络核实设备地址。'],
  ['视频格式怎么选？', <>日常直连高性能虚拟屏，建议在「高级设置 → 显示与性能 → 视频格式」选择「自动」。经常查看彩色小字和细线，也可以在支持的电脑上试用「HEVC 4:4:4（实验）」。<a href={release}>了解本次 4K 滚动和解码优化 ↗</a></>],
  ['怎样让 Mac 在会话期间保持唤醒？', '直连高性能虚拟屏时，可在「高级设置」勾选「会话期间保持 Mac 唤醒」。需要先在 Mac 的「共享」中开启「远程登录」，允许同一账户通过 SSH 登录。此项默认关闭，启用后实体显示器也可能保持亮起。会话结束后恢复系统的电源设置。'],
  ['传文件有哪些限制？', '虚拟屏每个普通文件最多 128 MiB，可多选后依次发送。接收文件后，先点「另存到 Windows」完成保存，再关闭面板。使用原屏时，可从查看器工具栏打开「文件工具」。'],
  ['如何获取新版？', <>在连接首页左下角点「检查更新」。发现新版本后点「立即更新」，互会下载并校验文件，替换后自动重启。也可以直接从 <a href={repo + '/releases'}>GitHub Releases ↗</a> 下载。</>],
  ['有 4K 屏幕共享的历史实测数据吗？', <Archive/>],
];

export function Questions() {
  return <section className="faq wrap" id="faq" aria-labelledby="faq-title">
    <div className="faq-intro">
      <h2 id="faq-title">常见问题</h2>
      <a className="more" href={repo + '/issues'}>在 GitHub 反馈问题<Icon name="external" size={17}/></a>
    </div>
    <div className="answers">{questions.map(([question, answer], i) =>
      <details key={question} id={i === questions.length-1 ? 'performance' : undefined}>
        <summary>{question}<Icon name="plus" size={21}/></summary>
        {i === questions.length-1 ? answer : <p>{answer}</p>}
      </details>)}</div>
  </section>;
}
