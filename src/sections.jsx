import { en, root } from './locale.js';
import { useState } from 'react';
import { Icon, repo, release } from './ui.jsx';
import { connection, ImageLink } from './tour.jsx';
import frames from './frames.json';
import './sections.css';

const views = [
  ['window', (en ? "Window" : '窗口'), 'virtual', (en ? "Drag the right edge of the preview to resize the desktop." : '拖动演示窗口的右边缘，试试调整桌面宽度。')],
  ['full', (en ? "Full screen" : '全屏'), 'expand', (en ? "Press F10 to show the toolbar or F11 to leave full screen." : '按 F11 退出全屏，按 F10 呼出工具栏。')],
  ['mini', (en ? "Pin" : '置顶小窗'), 'pin', (en ? "Keep a small window on top to watch a task on your Mac." : '把远程画面留在角落，随时看一眼 Mac 上的进度。')],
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
  return <div role="slider" tabIndex="0" className="resize-handle" aria-label={en ? "Preview width" : "演示窗口宽度"}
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
      <div className="eyebrow" id="modes">{en ? "Windows x64 · Virtual display" : "Windows x64 · 高性能虚拟屏"}</div>
      <h2 id="display-title">{en ? "A desktop that" : "窗口多大，"}<br/><em>{en ? "fits your window." : "桌面就多大。"}</em></h2>
      <p>{en ? "Widen the window to see more code. Go full screen to edit, then pin a small view while the build runs." : "拉宽窗口，Mac 桌面跟着变宽。全屏写代码，等编译时切回置顶小窗。"}</p>
      <div className="switcher" role="group" aria-label={en ? "Preview mode" : "演示窗口模式"}>
        {views.map(([id, label, icon], i) =>
          <button type="button" key={id} aria-pressed={i === mode} onClick={() => setMode(i)}>
            <Icon name={icon} size={17}/>{label}
          </button>)}
      </div>
      <small className="hint" aria-live="polite">{views[mode][3]}</small>
    </div>
    <div className="display-art" data-view={views[mode][0]} style={{ '--demo-width': width + '%', '--left': windowLeft + '%' }}>
      <div className="pc" role="img" aria-label={(en ? `Mac desktop on Windows, ${views[mode][1]} preview` : `Windows 中的 Mac 桌面，${views[mode][1]}模式示意`)}>
        <div className="taskbar">
          <Icon name="windows"/><span>{en ? "Search" : "搜索"}</span><i/><b/><img src={root + "hu-blue.png"} width="22" height="22" loading="lazy" alt=""/>
          <time>09:41</time>
        </div>
        <div className="mac-window">
          <div className="bar">
            <img src={root + "hu-blue.png"} width="16" height="16" alt=""/>互
            <span>{en ? "•••　Tools　　 Clipboard　　 Send files" : "•••　工具　　 剪贴板　　 发送文件"}</span>
            <Icon name="expand"/> <i/> <Icon name="close"/>
          </div>
          <div className="mac-surface">
            <span className="menubar"><b>{en ? "Finder　 File　 Edit　 View　 Go" : "访达　 文件　 编辑　 显示　 前往"}</b><time>{en ? "Wed　09:41" : "周三　09:41"}</time></span>
            <div className="dock-mini"/>
          </div>
        </div>
      </div>
      {mode === 0 && <ResizeHandle width={width} setWidth={setWidth}/>}
    </div>
    <div className="specs">
      <div><h3>4K</h3><p>{en ? "Lock the desktop at 3840 × 2160. Resizing the viewer keeps your Mac windows in place." : "选择「固定 4K 桌面」，保留 3840 × 2160 的工作区。缩放窗口时，桌面布局不变。"}</p></div>
      <div><h3>Retina</h3><p>{en ? "Let the app adjust clarity as you resize, or choose 2× Retina for sharper text and icons." : "默认按窗口自动调整清晰度，也可以指定 2 倍 Retina 显示，细看文字和图标。"}</p></div>
      <div><h3>HEVC</h3><p>{en ? "Automatic mode tries HEVC first when your PC passes the local checks. You can also select H.264." : "视频格式选「自动」，通过本机检测后会优先尝试 HEVC，也可手动选择 H.264。"}</p></div>
    </div>
    <small className="requirements">{en ? "High-performance virtual displays require Apple silicon and macOS 14 or later. Use the original display on Intel Macs." : "高性能虚拟屏需要 Apple 芯片和 macOS 14 或更高版本。Intel Mac 可使用原屏。"}</small>
  </section>;
}

const shortcuts = [['C', (en ? "Copy" : '复制')], ['V', (en ? "Paste" : '粘贴')], ['Z', (en ? "Undo" : '撤销')], ['S', (en ? "Save" : '保存')]];

function ShortcutDemo() {
  const [key, setKey] = useState('C');
  return <article className="shortcut pane" onPointerMove={light}>
    <div className="illustration keyboard" key={key} role="img" aria-label={(en ? `Ctrl + ${key} maps to Command + ${key}` : `Ctrl + ${key} 对应 Command + ${key}`)}>
      <div className="chord"><kbd>Ctrl</kbd><kbd>{key}</kbd></div>
      <Icon name="right" size={26}/>
      <div className="chord"><kbd>⌘</kbd><kbd>{key}</kbd></div>
    </div>
    <div className="pane-info">
      <h3>{en ? "Ctrl sends ⌘ by default" : "默认按 Ctrl 发送 ⌘"}</h3>
      <p>{en ? "On Windows, Win sends Control and Alt sends Option by default. Choose one of six layouts in Advanced settings → Input and clipboard → Modifier key mapping. Shortcuts follow your layout." : "Windows 默认用 Win 发送 ⌃，Alt 发送 ⌥。打开「高级设置 → 键鼠与剪贴板 → 修饰键映射」，可选六种布局，快捷键随之切换。"}</p>
      <div className="choices" role="group" aria-label={en ? "Try a keyboard shortcut" : "试试常用快捷键"}>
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
      <h3>{en ? "Files go both ways" : "文件，两边都能传"}</h3>
      <p aria-live="polite">{reverse
        ? (en ? "Select a file in Finder. Open Receive Files to read the selection, then save the received file to Windows." : '在 Mac 访达里选好文件，打开「接收文件」读取所选路径。接收后点「另存到 Windows」完成保存。')
        : (en ? "Choose Send Files on the virtual display and pick a destination folder on your Mac. Select several files to send them in sequence." : '在虚拟屏点「发送文件」，选好 Mac 上的目标文件夹。一次选中多个文件，互会依次发送。')}</p>
      <button type="button" className="direction" onClick={() => setReverse(!reverse)} title={en ? "Reverse transfer direction" : "切换文件传输方向"}>
        {reverse ? 'Mac' : 'Windows'} <Icon name="right" size={16}/><span className="sr-only">{en ? "to" : "到"}</span> {reverse ? 'Windows' : 'Mac'}
        <Icon name="swap" size={17}/><span className="sr-only">{en ? ", reverse transfer direction" : "，切换文件传输方向"}</span>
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
      <div className="eyebrow">{en ? "Windows · Everyday tools" : "Windows · 跨设备操作"}</div>
      <h2 id="tools-title">{en ? "Two computers. " : "换了电脑，"}<em>{en ? "One workflow." : "习惯照旧。"}</em></h2>
      <div className="panes"><ShortcutDemo/><FileDemo/></div>
    </section>
  </>;
}

const steps = [
  [(en ? "Enable Screen Sharing on the Mac" : '在 Mac 开启屏幕共享'), (en ? "Open System Settings → General → Sharing. Turn on Screen Sharing and allow access for the Mac account you plan to use." : '打开「系统设置 → 通用 → 共享」，启用「屏幕共享」，允许要登录的 Mac 账户访问。')],
  [(en ? "Find your Mac" : '找到你的 Mac'), (en ? "Use the same local network. On Windows, run hu-remote.exe and search for your Mac. On Android, open My Macs and select a device or tap Add Mac." : '连接同一局域网。Windows 双击 hu-remote.exe，点「查找设备」。Android 在「我的 Mac」里选择设备，或点「添加 Mac」输入地址。')],
  [(en ? "Choose a display and sign in" : '选择屏幕，登录 Mac'), (en ? "Pick a virtual display or the original screen. Enter your Mac credentials and click Connect. Save the connection to use it again." : '选择虚拟屏或 Mac 原屏，输入 Mac 账户和密码，点「连接」。保存后，下次从设备列表直接打开。')],
];

export function Setup({ onPreview }) {
  return <section className="guide wrap" id="setup" aria-labelledby="setup-title">
    <div className="eyebrow">{en ? "Setup" : "连接指南"}</div>
    <h2 id="setup-title">{en ? "Your first connection " : "第一次连接，"}<em>{en ? "in three steps." : "只需三步。"}</em></h2>
    <div className="guide-layout">
      <div className="guide-picture">
        <ImageLink item={connection} onPreview={onPreview}>
          <img src={connection.src} width={connection.width} height={connection.height} alt={connection.alt} loading="lazy"/>
        </ImageLink>
      </div>
      <div><ol>{steps.map(([heading, body], i) => <li key={heading}>
        <span aria-hidden="true">{i+1}</span><div><h3>{heading}</h3><p>{body}</p></div>
      </li>)}</ol><div className="guide-more"><a href="./guides/" className="more">{en ? "Browse all setup guides" : "查看全部使用指南"}<Icon name="right" size={18}/></a></div></div>
    </div>
  </section>;
}

function Archive() {
  const [second, setSecond] = useState(1);
  return <div className="archive">
    <p>{en ? "On December 1, 2026, Hu Remote v0.2.6 for Windows displayed an average of 52.79 distinct source frames per second while scrolling a 4K virtual desktop over a LAN using H.264. The 95th percentile frame interval was 25.0 ms. These results apply only to that setup." : "2026 年 12 月 1 日，互 v0.2.6 在局域网以 H.264 传输 4K 虚拟屏的办公滚动画面，Windows 窗口平均每秒显示 52.79 个不同源帧。帧间隔 P95 为 25.0 毫秒。这组数据只代表当时的测试环境。"}</p>
    <figure>
      <figcaption>{en ? "Visible frames in the first 30 seconds " : "前 30 秒的逐秒可见帧数 "}<output htmlFor="second">{en ? `${second}s · ${frames[second-1]} frames` : `第 ${second} 秒 · ${frames[second-1]} 帧`}</output></figcaption>
      <div className="archive-bars" aria-hidden="true" onPointerDown={e => {
        const rect = e.currentTarget.getBoundingClientRect();
        setSecond(Math.max(1, Math.min(frames.length, 1 + Math.floor((e.clientX - rect.x)/rect.width*frames.length))));
      }}>
        {frames.map((n,i) => <i key={i} data-current={i+1 === second} style={{height: (n-50)*23 + '%'}}/>)}
      </div>
      <input type="range" id="second" min="1" max={frames.length} value={second} aria-label={en ? "Frames per second" : "查看每秒帧数"}
        aria-valuetext={(en ? `Second ${second}, ${frames[second-1]} frames` : `第 ${second} 秒，${frames[second-1]} 帧`)} onChange={e => setSecond(+e.target.value)}/>
      <small>{en ? "The vertical axis starts at 50. Counts use distinct source frame IDs visible in the Windows compositor. " : "纵轴从 50 帧起，按 Windows 合成窗口中的源帧编号去重。"}<a href={repo + '/blob/d51170ecda0408f3e9b62865bde0546d19d04e94/qa/hp_presented_office.py'}>{en ? "Test script ↗" : "测试脚本 ↗"}</a></small>
    </figure>
  </div>;
}

const questions = [
  [en ? 'Can I use a phone without a keyboard?' : 'Android 手机没有外接键盘也能用吗？',
    <>{en ? 'Yes. Choose direct touch or use the screen like a trackpad. You can bring up the on-screen keyboard for text. ' : '可以。可选直接触控或触控板模式，输入文字时用软键盘。'}<a href="./guides/android-to-mac/">{en ? 'Connect from Android ↗' : '查看手机和平板连接指南 ↗'}</a></>],
  [en ? 'Why isn’t a swipe reaching the Mac?' : '小米平板键盘盖的手势没传到 Mac 怎么办？',
    <>{en ? 'In Input → Trackpad test, check Max contacts. The test requests capture separately. If the session doesn’t capture the pointer, try More → Lock mouse. ' : '在「键盘与指针 → 触控板自测」查看「最多触点」。自测会单独请求接管。如果会话中没有自动锁定指针，可试试「更多 → 锁定鼠标」。'}<a href="./guides/tablet-trackpad/">{en ? 'Trackpad controls ↗' : '查看手势说明 ↗'}</a></>],
  [(en ? "What should I install on my Mac?" : 'Mac 上需要安装什么？'), (en ? "Nothing extra. Enable the built-in Screen Sharing service. If Remote Management is already on, check that your account has permission to control the Mac." : '无需另装软件。打开系统自带的「屏幕共享」即可。如果 Mac 已启用「远程管理」，请确认你的账户有控制权限。')],
  [(en ? "Which display should I choose?" : '应该选虚拟屏还是 Mac 原屏？'), (en ? "Use the original screen to keep your existing desktop or to connect to an Intel Mac. A virtual display can follow the Windows window on Apple silicon with macOS 14 or later. Choose Custom video size to set the initial viewing area. You can then drag any edge to resize the window while keeping the Mac resolution unchanged." : '想接着操作 Mac 显示器上的现有窗口，或者使用 Intel Mac，选「使用 Mac 原屏」。想让工作区跟随 Windows 窗口调整，选「随窗口创建虚拟屏」，需要运行 macOS 14 或更高版本的 Apple 芯片 Mac。也可以选「自定义画面尺寸」指定初始画面区，之后拖动窗口边缘只缩放画面，Mac 分辨率保持不变。')],
  [(en ? "Why can’t I find my Mac?" : '局域网里找不到 Mac 怎么办？'), (en ? "Check that both devices share a local network, that the Mac is awake and that your account has access. Enter its local IP address or hostname manually if needed. Verify the address on a trusted network before signing in." : '确认两台设备在同一局域网、Mac 处于唤醒状态，且已允许你的账户共享屏幕。也可以在连接首页手动输入 Mac 的局域网 IP 地址或主机名。首次连接时请在可信网络核实设备地址。')],
  [(en ? "Which video format should I use on Windows?" : 'Windows 上的视频格式怎么选？'), <>{en ? "For a direct connection to a high-performance virtual display, start with Automatic under Advanced Settings → Display and Performance. On supported PCs, experimental HEVC 4:4:4 can help with fine colored details. " : "日常直连高性能虚拟屏，建议在「高级设置 → 显示与性能 → 视频格式」选择「自动」。经常查看彩色小字和细线，也可以在支持的电脑上试用「HEVC 4:4:4（实验）」。"}<a href={release}>{en ? "Read the release notes ↗" : "查看更新说明 ↗"}</a></>],
  [(en ? "How can I keep my Mac awake from Windows?" : '如何在 Windows 会话期间让 Mac 保持唤醒？'), (en ? "For direct high-performance virtual sessions, enable Remote Login for the same account under Sharing on the Mac. Then enable Keep Mac Awake in Advanced Settings. This optional SSH feature is off by default and may keep the physical display on. Normal power settings resume when you disconnect." : '直连高性能虚拟屏时，可在「高级设置」勾选「会话期间保持 Mac 唤醒」。需要先在 Mac 的「共享」中开启「远程登录」，允许同一账户通过 SSH 登录。此项默认关闭，启用后实体显示器也可能保持亮起。会话结束后恢复系统的电源设置。')],
  [(en ? "What are the Windows file transfer limits?" : 'Windows 上传文件有哪些限制？'), (en ? "Virtual sessions support regular files up to 128 MiB each. Send multiple files in sequence. Save incoming files to Windows before closing the panel. On the original display, open File Tools in the viewer toolbar." : '虚拟屏每个普通文件最多 128 MiB，可多选后依次发送。接收文件后，先点「另存到 Windows」完成保存，再关闭面板。使用原屏时，可从查看器工具栏打开「文件工具」。')],
  [(en ? "How do I update?" : '如何获取新版？'), <>{en ? "Use Check for Updates in the Windows connection window or in Android settings. For a manual update, choose the EXE on Windows or the official APK on Android from " : "Windows 在连接首页左下角检查更新，Android 在设置里检查更新。手动更新时，请从 "}<a href={repo + '/releases'}>GitHub Releases ↗</a>{en ? "." : " 下载对应平台的 EXE 或正式版 APK。"}</>],
  [(en ? "Are there past Windows 4K performance measurements?" : '有 Windows 端的 4K 历史实测数据吗？'), <Archive/>],
];

export function Questions() {
  return <section className="faq wrap" id="faq" aria-labelledby="faq-title">
    <div className="faq-intro">
      <h2 id="faq-title">{en ? "FAQ" : "常见问题"}</h2>
      <a className="more" href={repo + '/issues'}>{en ? "Report an issue on GitHub" : "在 GitHub 反馈问题"}<Icon name="external" size={17}/></a>
    </div>
    <div className="answers">{questions.map(([question, answer], i) =>
      <details key={question} id={i === questions.length-1 ? 'performance' : undefined}>
        <summary>{question}<Icon name="plus" size={21}/></summary>
        {i === questions.length-1 ? answer : <p>{answer}</p>}
      </details>)}</div>
  </section>;
}
