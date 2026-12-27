import { useEffect, useState } from 'react';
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

// The diagram describes the default bindings, never captures actual gestures.
const bindings = [
  ['spaces', en ? 'Switch desktops' : '切换桌面', '↔', en ? 'Swipe left or right with three fingers to move between Mac desktops.' : '三指左右滑，在 Mac 的不同桌面之间切换。'],
  ['mission', en ? 'Mission Control' : '调度中心', '↑', en ? 'Swipe up with three fingers for Mission Control. Swipe down for windows in the current app.' : '三指上滑打开调度中心，下滑查看当前应用的窗口。'],
  ['scroll', en ? 'Scroll and zoom' : '滚动与缩放', '↕', en ? 'Scroll with two fingers. Pinch to send app zoom shortcuts or set it to zoom only the local view.' : '双指滑动可滚动页面。捏合默认向 Mac 发送应用缩放快捷键，也可改成只缩放本地画面。'],
  ['release', en ? 'Release pointer' : '释放指针', 'Esc', en ? 'Tap Esc on the physical keyboard to release a captured pointer. Hold Esc to pause system shortcut capture.' : '单按实体键盘的 Esc 释放已锁定的指针。长按 Esc 可暂停接管系统快捷键。'],
];

export function Android({ onPreview }) {
  const [selected, setSelected] = useState(0);
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const [mode, , , info] = bindings[selected];
  return <section id="android" className="mobile-feature wrap" aria-labelledby="android-title">
    <div className="mobile-copy">
      <div className="eyebrow">Android 11+ · {en ? 'Tablets and phones' : '平板与手机'}</div>
      <h2 id="android-title">{en ? 'Attach a keyboard.' : '接上键盘盖，'}<br/><em>{en ? 'Swipe between desktops.' : '轻扫切桌面。'}</em></h2>
      <p>{en ? 'Using a Xiaomi Pad keyboard cover? Try Input → Trackpad test, then check that “Auto-capture during sessions” is on.' : '用小米平板键盘盖时，先在「键盘与指针」里自测触控板，确认「会话中自动接管触控板」已开启。'}</p>
      <div hidden={!interactive} className="gesture-choices" role="group" aria-label={en ? 'Preview trackpad controls' : '预览触控板操作'}>
        {bindings.map(([id, label, symbol], i) =>
          <button type="button" key={id} aria-pressed={i === selected} onClick={() => setSelected(i)}>
            <span aria-hidden="true">{symbol}</span>{label}
          </button>)}
      </div>
      <p className="gesture-hint" aria-live="polite">{interactive ? info : bindings.map(item => item[3]).join(en ? ' ' : '')}</p>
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
        <div className="pad-surface">
          <div className="pad-fingers" key={mode}><b/><b/>{mode !== 'scroll' && <b/>}</div>
        </div>
      </div>
    </div>
    <div className="mobile-details">
      <div>
        <h3>{en ? 'External keyboards and mice' : '外接键盘和鼠标'}</h3>
        <p>{en ? 'On Xiaomi tablet keyboards, the four rings between Fn and Alt mark the Meta key. Android defaults to Ctrl → Control, Meta → Command and Alt → Option. Choose from six layouts in Input or Session tools. You can also adjust scrolling and pointer speed.' : '小米键盘盖上，Fn 与 Alt 之间印着四个圆环的是四叶键（Meta）。Android 默认映射为 Ctrl → ⌃、四叶键 → ⌘、Alt → ⌥。在「键盘与指针」或「会话工具」里可以切换六种修饰键布局，也能调整鼠标滚动方向和移动速度。'}</p>
      </div>
      <div>
        <h3>{en ? 'A layout that fits your phone' : '手机上也好操作'}</h3>
        <p>{en ? 'Hold your phone upright for a translucent navigation bar at the bottom. Tap directly or use the screen as a trackpad. A physical keyboard keeps the on-screen keyboard tucked away.' : '手机竖屏时，透明玻璃导航栏在屏幕底部。可以直接触控，也能把屏幕当触控板用。接入实体键盘后，软键盘不会自动弹出。'}</p>
      </div>
    </div>
    <small className="requirements">{en ? 'Default gestures shown. Three-finger swipes require Android to report three separate touch points.' : '图示为默认操作。三指滑动需要 Android 将三个独立触点传给互，可在触控板自测里查看。'}</small>
  </section>;
}
