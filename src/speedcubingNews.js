// The practice lab is the primary experience; news is bounded and secondary.
export function speedcubingUpdates(articles = []) {
  const byUrl = new Map();
  for (const article of articles) {
    if (!article?.title || !Number.isFinite(Date.parse(article.date || article.published))) continue;
    try {
      const url = new URL(article.url);
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      url.hash = '';
      byUrl.set(url.href, article);
    } catch { continue; }
  }
  return [...byUrl.values()].sort((a, b) =>
    Date.parse(b.date || b.published) - Date.parse(a.date || a.published)
  ).slice(0, 3);
}
