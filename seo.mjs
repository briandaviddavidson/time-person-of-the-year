// Build-time SEO for the single-page app. The page is client-rendered, so the
// raw HTML would otherwise be an empty <div id="root">. This generates the
// title, description, canonical URL, social tags, structured data, and a plain
// HTML list of every honoree from people.json. React replaces the list on load.

export const SITE_URL = 'https://briandaviddavidson.com/time/';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildSeo(people) {
  const rows = people
    .map((p) => ({ ...p, y: Number(p.year) }))
    .filter((p) => p.y)
    .sort((a, b) => b.y - a.y);
  const first = rows[rows.length - 1].y;
  const latest = rows[0];
  const title = `TIME Person of the Year: Every Honoree, ${first}–${latest.y}`;
  const description =
    `Every TIME Person of the Year since ${first} in one sortable table, with charts by age, ` +
    `country and category. ${latest.y} honoree: ${latest.name}.`;

  const head = `
    <link rel="canonical" href="${SITE_URL}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="briandaviddavidson.com" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${SITE_URL}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: `TIME Person of the Year honorees, ${first}–${latest.y}`,
      description,
      url: SITE_URL,
      temporalCoverage: `${first}/${latest.y}`,
      keywords: ['TIME Person of the Year', 'Man of the Year', 'TIME magazine', 'honorees by year'],
    })}</script>`;

  const list = rows
    .map((p) => {
      const detail = [p.title, p.country].filter(Boolean).join(', ');
      return `<li>${esc(p.year)}: ${esc(p.name)}${detail ? ` (${esc(detail)})` : ''}</li>`;
    })
    .join('');
  const body =
    `<main><h1>TIME Person of the Year</h1><p>${esc(description)}</p>` +
    `<h2>Every TIME Person of the Year, ${first}–${latest.y}</h2><ol reversed>${list}</ol></main>`;

  return { title, description, head, body };
}

export function seoPlugin(people) {
  const seo = buildSeo(people);
  return {
    name: 'seo-prerender',
    transformIndexHtml(html) {
      return html
        .replace(/<title>.*?<\/title>/, `<title>${esc(seo.title)}</title>`)
        .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(seo.description)}$2`)
        .replace('</head>', `${seo.head}\n  </head>`)
        .replace('<div id="root"></div>', `<div id="root">${seo.body}</div>`);
    },
  };
}
