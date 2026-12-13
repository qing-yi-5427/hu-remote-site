import { readFile, readdir } from 'node:fs/promises';
import { site } from './metadata.mjs';

// IndexNow ownership proofs are public text files. Send only canonical URLs
// served from this project, even when it is hosted under a Pages subdirectory.
const allowed = ['https://huremote.qyvega.top/','https://qing-yi-5427.github.io/hu-remote-site/'];
if (!allowed.includes(site)) throw Error('Unexpected host');
const files = (await readdir('dist')).filter(s => /^[a-f0-9]{32}\.txt$/.test(s));
if(files.length!==1) throw Error('Build with one public IndexNow verification file');
const key = files[0].slice(0,-4);
const keyLocation = site + files[0];
const options = {redirect:'error',signal:AbortSignal.timeout(60000)};
async function get(url) {
  const res = await fetch(url,options);
  if (!res.ok) throw Error(url+' returned '+res.status);
  return res.text();
}
if ((await get(keyLocation)).trim() !== key) throw Error('Ownership proof unavailable');
const sitemap = await get(site+'sitemap.xml');
if (sitemap.trim() !== (await readFile('dist/sitemap.xml','utf8')).trim()) throw Error('Sitemap does not match this build');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if (!urlList.length || !urlList.every(url => url.startsWith(site) && new URL(url).href===url)) throw Error('Unrecognized site map URLs');
for (let i=0;i<urlList.length;i+=4) {
  await Promise.all(urlList.slice(i,i+4).map(async url=>{
    if (!(await get(url)).includes('<link rel="canonical" href="'+url+'">')) throw Error('Canonical not ready '+url);
  }));
}
const result = await fetch('https://api.indexnow.org/indexnow',{
  ...options, method:'POST', headers:{'Content-Type':'application/json; charset=utf-8'},
  body:JSON.stringify({host:new URL(site).hostname, key, keyLocation, urlList}),
});
if(![200,202].includes(result.status)) throw Error('IndexNow responded '+result.status);
console.log('IndexNow HTTP '+result.status+' for '+urlList.length+' URLs. This does not confirm indexing.');
