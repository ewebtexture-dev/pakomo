const xmlEntities = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'};

export function sitemapXml(entries) {
  const escape = value => String(value).replace(/[&<>"']/g, character => xmlEntities[character]);
  const urls = entries.map(({url,lastModified}) => {
    const date = lastModified ? new Date(lastModified) : null;
    const modified = date && Number.isFinite(date.getTime())
      ? `\n<lastmod>${date.toISOString()}</lastmod>` : '';
    return `<url>\n<loc>${escape(url)}</loc>${modified}\n</url>`;
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.join('\n') + '\n</urlset>\n';
}
