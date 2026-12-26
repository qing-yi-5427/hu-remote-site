import manifest from '../package.json' with { type: 'json' };

// Pin both binaries and their checksum file to the same public release.
// Only advance the site version once all three assets are available.
export const version = manifest.version;
export const repo = 'https://github.com/qing-yi-5427/hu-remote';
export const release = `${repo}/releases/latest`;
const assets = `${repo}/releases/download/v${version}`;
export const download = `${assets}/hu-remote.exe`;
export const androidDownload = `${assets}/hu-android-${version}.apk`;
export const checksums = `${assets}/SHA256SUMS.txt`;
