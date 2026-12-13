export const site = process.env.HU_SITE || 'https://huremote.qyvega.top/';
if (!/^https:\/\/[a-z0-9.-]+\/[a-z0-9-/]*$/i.test(site) || !site.endsWith('/')) throw Error('Expected a public HTTPS directory');
export const repo = 'https://github.com/qing-yi-5427/hu-remote';
export const download = repo + '/releases/latest/download/hu-remote.exe';
export const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const pageURL = (en, path = '') => site + (en ? 'en/' : '') + path;

export function head(en, path, title, description, version, image='share.jpg') {
  const url = pageURL(en, path);
  const schema = {
    '@context':'https://schema.org', name: path ? title : 'Hu Remote', url, description,
    inLanguage: en ? 'en' : 'zh-Hans', image: site + image,
    ...(!path ? {
      '@type':'SoftwareApplication', alternateName:['互','hu-remote'], applicationCategory:'UtilitiesApplication',
      operatingSystem:'Windows x64', softwareVersion:version, downloadUrl:download, sameAs:repo,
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
    <meta property="og:image:alt" content="${en?'Hu Remote on Windows with a simulated Mac desktop':'互在 Windows 上的界面，桌面内容为模拟示意'}">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`;
}
