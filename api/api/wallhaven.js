// Serverless proxy for Wallhaven's search API.
// Wallhaven's API sends no Access-Control-Allow-Origin header, so a browser
// can never fetch() it directly from any hosted domain — this function runs
// server-side (no CORS involved between servers) and hands the JSON back to
// the page as same-origin data, which the browser is happy to read.
export default async function handler(req, res) {
  const { q = '', categories = '100', purity = '100', sorting = 'relevance', ratios = '', page = '1' } = req.query;

  const params = new URLSearchParams({ q, categories, purity, sorting, page: String(page) });
  if (ratios) params.set('ratios', ratios);

  try {
    const upstream = await fetch(`https://wallhaven.cc/api/v1/search?${params.toString()}`);
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.send(body);
  } catch (err) {
    res.status(502).json({ error: 'upstream_unreachable' });
  }
}
