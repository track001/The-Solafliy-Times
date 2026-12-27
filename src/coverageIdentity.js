function coverageURL(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_.*|fbclid|gclid|mc_cid|mc_eid)$/i.test(key)) url.searchParams.delete(key);
    }
    url.searchParams.sort();
    return url.href.replace(/\/$/, '');
  } catch { return ''; }
}
function coverageText(value) {
  return String(value || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
export function uniqueCoverage(sources, excluded = []) {
  const seenURLs = new Set();
  const seenHeadlines = new Set();
  const unique = [];
  const identity = source => {
    const url = coverageURL(source.url);
    const publisher = String(source.source || '').trim() || (url ? new URL(url).hostname.replace(/^www\./, '') : '');
    const headline = coverageText(source.title);
    return {url, publisher, key: headline && publisher ? coverageText(publisher) + '|' + headline : ''};
  };
  for (const item of excluded.filter(Boolean)) {
    const primary = identity(item);
    if (primary.url) seenURLs.add(primary.url);
    if (primary.key) seenHeadlines.add(primary.key);
  }
  for (const source of sources) {
    if (!source || !source.title) continue;
    const {url, publisher, key} = identity(source);
    if (!url || seenURLs.has(url) || (key && seenHeadlines.has(key))) continue;
    seenURLs.add(url);
    if (key) seenHeadlines.add(key);
    unique.push({...source, publisher});
  }
  return unique;
}

