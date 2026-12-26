import { repo, version, download, androidDownload, checksums } from '../src/releases.js';
import { capture } from '../src/captures.js';

export const site = process.env.HU_SITE || 'https://huremote.qyvega.top/';
if (!/^https:\/\/[a-z0-9.-]+\/[a-z0-9-/]*$/i.test(site) || !site.endsWith('/')) throw Error('Expected a public HTTPS directory');
export { repo, version, download, androidDownload, checksums };
export const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const pageURL = (en, path = '') => site + (en ? 'en/' : '') + path;

export function head(en, path, title, description, image = capture('tablet-home').src, alt) {
  const url = pageURL(en, path);
  const imageAlt = alt || (en ? 'Hu Remote on an Android tablet, showing the Chinese interface' : '互 Android 平板版的「我的 Mac」界面');
  const schema = {
    '@context':'https://schema.org', name: path ? title : 'Hu Remote', url, description,
    inLanguage: en ? 'en' : 'zh-Hans', image: site + image,
    ...(!path ? {
      '@type':'SoftwareApplication', alternateName:['互','hu-remote'], applicationCategory:'UtilitiesApplication',
      operatingSystem:['Windows x64','Android 11+'], softwareVersion:version,
      downloadUrl:[download,androidDownload], sameAs:repo,
      screenshot:['screen','tablet-home','tablet-input','phone-home'].map(name => site + capture(name).src),
    } : {
      '@type': path === 'guides/' ? 'CollectionPage' : 'TechArticle',
      isPartOf:{'@type':'WebSite',name:'Hu Remote',url:pageURL(en)},
    }),
  };
  return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${url}">
    <link rel="alternate" hreflang="zh-Hans" href="${pageURL(false,path)}">
    <link rel="alternate" hreflang="en" href="${pageURL(true,path)}">
    <link rel="alternate" hreflang="x-default" href="${pageURL(false,path)}">
    <link rel="sitemap" type="application/xml" href="${site}sitemap.xml">
    <meta property="og:type" content="${path && path !== 'guides/' ? 'article' : 'website'}">
    <meta property="og:site_name" content="Hu Remote">
    <meta property="og:locale" content="${en?'en_US':'zh_CN'}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${site + image}">
    <meta property="og:image:alt" content="${esc(imageAlt)}">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`;
}
