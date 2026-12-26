import { en, root } from './locale.js';
import { androidDownload, download } from './releases.js';

export { repo, release } from './releases.js';

export function GitHubMark() {
  // GitHub’s official mark-github-24 from Primer Octicons.
  return <svg className="github-mark" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M10.226 17.284c-2.965-.36-5.054-2.493-5.054-5.256 0-1.123.404-2.336 1.078-3.144-.292-.741-.247-2.314.09-2.965.898-.112 2.111.36 2.83 1.01.853-.269 1.752-.404 2.853-.404 1.1 0 1.999.135 2.807.382.696-.629 1.932-1.1 2.83-.988.315.606.36 2.179.067 2.942.72.854 1.101 2 1.101 3.167 0 2.763-2.089 4.852-5.098 5.234.763.494 1.28 1.572 1.28 2.807v2.336c0 .674.561 1.056 1.235.786 4.066-1.55 7.255-5.615 7.255-10.646C23.5 6.188 18.334 1 11.978 1 5.62 1 .5 6.188.5 12.545c0 4.986 3.167 9.12 7.435 10.669.606.225 1.19-.18 1.19-.786V20.63a2.9 2.9 0 0 1-1.078.224c-1.483 0-2.359-.808-2.987-2.313-.247-.607-.517-.966-1.034-1.033-.27-.023-.359-.135-.359-.27 0-.27.45-.471.898-.471.652 0 1.213.404 1.797 1.235.45.651.921.943 1.483.943.561 0 .92-.202 1.437-.719.382-.381.674-.718.944-.943" />
  </svg>;
}

const glyphs = {
  android: <><path fill="currentColor" stroke="none" fillRule="evenodd" d="M1 18a11 11 0 0 1 22 0H1Zm6.2-5.8a1 1 0 1 0 0 2 1 1 0 1 0 0-2Zm9.6 0a1 1 0 1 0 0 2 1 1 0 1 0 0-2Z"/><path d="M4.5 4.2 7 8.3m12.5-4.1L17 8.3"/></>,
  tablet: <><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M10 17h4"/></>,
  keyboard: <><rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M5 9h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2M5 12h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2m3.3 0h.2M8.5 15.5h7"/></>,
  windows: <path fill="currentColor" stroke="none" d="M2 2h9.35v9.35H2zm10.65 0H22v9.35h-9.35zM2 12.65h9.35V22H2zm10.65 0H22V22h-9.35z"/>,
  play: <path fill="currentColor" stroke="none" d="M6 4.8a1.3 1.3 0 0 1 2-1.1l12 7.2a1.3 1.3 0 0 1 0 2.2L8 20.3a1.3 1.3 0 0 1-2-1.1Z"/>,
  pause: <path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>,
  down: <path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>,
  arrow: <path d="m9 6 6 6-6 6"/>,
  external: <path d="M6 18 18 6M7 6h11v11"/>,
  close: <path d="m5 5 14 14m0-14L5 19"/>,
  menu: <path d="M3 8h18M3 16h18"/>,
  plus: <path d="M5 12h14M12 5v14"/>,
  up: <path d="M12 20V4m-7 7 7-7 7 7"/>,
  expand: <path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/>,
  zoom: <><circle cx="10.5" cy="10.5" r="7.5"/><path d="M10.5 7v7M7 10.5h7m2 5.5 5 5"/></>,
  monitor: <><rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M12 17v3m-4 1h8"/></>,
  virtual: <><path d="M8 4H5a2 2 0 0 0-2 2v11h5m2-13h9a2 2 0 0 1 2 2v3M7 17v3m-2 0h4"/><rect x="10.5" y="11" width="11.5" height="9" rx="1.5"/></>,
  connect: <><circle cx="12" cy="12" r="9" strokeDasharray="48 9"/><circle cx="12" cy="12" r="5" strokeDasharray="23 9"/><path d="m12 12 8-8"/></>,
  tools: <><path d="M3 6h6m4 0h8M3 12h10m4 0h4M3 18h3m4 0h11"/><circle cx="11" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></>,
  pin: <><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 12h7v5h-7z"/></>,
  swap: <path d="M4 8h16l-4-4m4 12H4l4 4"/>,
  right: <path d="M3 12h18l-6-6m6 6-6 6"/>,
};

export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyphs[name]}</svg>;
}

export function Wordmark() {
  return <a href="#top" className="brand" title={en ? "Back to home" : "返回首页"}>
    <img width="36" height="36" alt="" src={root + "hu-blue.png"} />互 <span>Hu Remote</span>
  </a>;
}

export function Download({ android = false }) {
  const platform = android ? 'Android 11+' : 'Windows x64';
  const file = android ? 'APK' : 'EXE';
  return <a className={'btn ' + (android ? 'glass android-download' : 'primary')} href={android ? androidDownload : download}
    aria-label={`${en ? 'Download' : '下载'} ${platform} ${file}`}>
    <Icon name={android ? 'android' : 'windows'} size={19}/>{platform}<Icon name="down" size={16}/>
  </a>;
}
