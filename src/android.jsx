import { useEffect, useRef, useState } from 'react';
import { en, root } from './locale.js';
import { capture } from './captures.js';
import { ImageLink } from './tour.jsx';
import { Icon } from './ui.jsx';
import './android.css';

const keyboard = {
  ...capture('tablet-input', root),
  name: en ? 'Input' : '键盘与指针',
  alt: en ? 'Android tablet settings for keyboard covers, trackpads, pointers and external keyboards' : 'Android 平板上的键盘盖触控板、鼠标和外接键盘设置',
};

// A button starts a short illustration. The browser never captures trackpad input.
const bindings = [
  ['pinch', en ? 'Pinch to zoom' : '双指缩放', '⤢', 2, en ? 'Point at a web page or PDF and spread two fingers. Compatible Mac apps zoom smoothly, with no extra software on the Mac.' : '指向网页或 PDF，双指张开放大、合拢缩小。支持捏合的 Mac 应用可以连续缩放，Mac 无需另装软件。'],
  ['scroll', en ? 'Scroll' : '双指滚动', '↕', 2, en ? 'Slide two fingers together to scroll up, down or sideways. Tap with two fingers to right-click.' : '双指同向滑动，上下阅读长文，左右查看宽表格。轻点两指相当于点右键。'],
  ['spaces', en ? 'Switch desktops' : '切换桌面', '↔', 3, en ? 'Swipe left or right with three fingers to switch between desktops on your Mac.' : '三指左右滑，在 Mac 的不同桌面之间切换。'],
  ['mission', en ? 'Mission Control' : '调度中心', '↑', 3, en ? 'Swipe up with three fingers for Mission Control, or down for the windows of the current app.' : '三指上滑打开调度中心，下滑查看当前应用的窗口。'],
  ['drag', en ? 'Three-finger drag' : '三指拖移', '↗', 3, en ? 'Turn on three-finger drag to move windows. Desktop and window gestures then use four fingers. Keep the default if your keyboard cover reports only three.' : '开启三指拖移后，指向标题栏，移动三指就能拖动窗口。此时切换桌面和查看窗口改用四指。只识别三指的键盘盖建议保留默认设置。'],
  ['release', en ? 'Release pointer' : '释放指针', 'Esc', 0, en ? 'Press Esc on your keyboard to release the pointer. Hold it to pause system shortcut capture.' : '单按实体键盘的 Esc 释放已锁定的指针。长按 Esc 可暂停接管系统快捷键。'],
];

export function Android({ onPreview }) {
  const [selected, setSelected] = useState(0);
  const [interactive, setInteractive] = useState(false);
  const surface = useRef(null);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    setInteractive(true);
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReplay(n => n + 1);
        observer.disconnect();
      }
    }, {threshold: .55});
    observer.observe(surface.current);
    return () => observer.disconnect();
  }, []);
  const [mode, , , fingers, info] = bindings[selected];
  return <section id="android" className="mobile-feature wrap" aria-labelledby="android-title">
    <div className="mobile-copy">
      <div className="eyebrow">Android 11+ · {en ? 'Tablets and phones' : '平板与手机'}</div>
      <h2 id="android-title">{en ? 'Add a keyboard cover.' : '双指捏合缩放，'}<br/><em>{en ? 'Pinch, scroll and swipe.' : '三指切换桌面。'}</em></h2>
      <p>{en ? 'In Input, run Trackpad test and turn on “Auto-capture during sessions”. Choose a gesture to see how it works.' : '接上小米平板键盘盖或外接触控板，在「键盘与指针」中自测，再开启「会话中自动接管触控板」。'}</p>
      <div hidden={!interactive} className="gesture-choices" role="group" aria-label={en ? 'Preview trackpad controls' : '预览触控板操作'}>
        {bindings.map(([id, label, symbol], i) =>
          <button type="button" key={id} aria-pressed={i === selected} onClick={() => { setSelected(i); setReplay(n => n + 1); }}>
            <span aria-hidden="true">{symbol}</span>{label}
          </button>)}
      </div>
      <p className="gesture-hint" aria-live="polite">{interactive ? info : bindings.map(item => item[4]).join(en ? ' ' : '')}</p>
      <a className="more" href="./guides/tablet-trackpad/">{en ? 'Set up a keyboard cover' : '查看键盘盖设置与手势说明'}<Icon name="right" size={18}/></a>
    </div>
    <div className="tablet-demo">
      <div className="tablet-case">
        <ImageLink item={keyboard} onPreview={onPreview}>
          <img loading="lazy" alt={keyboard.alt} width={keyboard.width} height={keyboard.height} src={keyboard.src}/>
        </ImageLink>
      </div>
      <div className="keyboard-cover" data-mode={mode} aria-hidden="true">
        <div className="cover-keys">
          {Array.from({length: 4}, (_, row) => <div key={row}>
            {Array.from({length: row === 3 ? 7 : 12}, (_, col) =>
              <i key={col}>{row === 0 && col === 0 ? 'Esc' : null}</i>)}
          </div>)}
        </div>
        <div className="pad-surface" ref={surface}>
          <div className="pad-fingers" key={replay}>
            {Array.from({length: fingers}, (_, i) => <b key={i}/>)}
          </div>
        </div>
      </div>
    </div>
    <div className="mobile-details">
      <div>
        <h3>{en ? 'External keyboards and mice' : '外接键盘和鼠标'}</h3>
        <p>{en ? 'On Xiaomi tablet keyboards, the four rings between Fn and Alt mark the Meta key. Android defaults to Ctrl → Control, Meta → Command and Alt → Option. Choose from six layouts in Input or under More in the toolbar. You can also adjust scrolling and pointer speed.' : '小米键盘盖上，Fn 与 Alt 之间印着四个圆环的是四叶键（Meta）。Android 默认映射为 Ctrl → ⌃、四叶键 → ⌘、Alt → ⌥。在「键盘与指针」或会话工具栏的「更多」里可以切换六种修饰键布局，也能调整鼠标滚动方向和移动速度。'}</p>
      </div>
      <div>
        <h3>{en ? 'A layout that fits your phone' : '手机上也好操作'}</h3>
        <p>{en ? 'Hold your phone upright for a translucent navigation bar at the bottom. Tap directly or use the screen as a trackpad. A physical keyboard keeps the on-screen keyboard tucked away.' : '手机竖屏时，透明玻璃导航栏在屏幕底部。可以直接触控，也能把屏幕当触控板用。接入实体键盘后，软键盘不会自动弹出。'}</p>
      </div>
    </div>
    <small className="requirements">{en ? 'Pull down the top handle or use Android Back to show the toolbar. Open More for settings. While the toolbar is open, Back or the red button disconnects.' : '连接时，下拉顶部小横条或触发 Android 返回可展开工具栏。点「更多」查看设置。工具栏展开时，再返回或点红色按钮会直接断开。'}</small>
  </section>;
}
