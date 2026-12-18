// Cloudflare Worker: ücretsiz CORS proxy + kenar önbelleği (Borsa Analiz Pro)
// Kullanım: https://SENIN-WORKER.workers.dev/?url=https%3A%2F%2Fquery1.finance.yahoo.com%2F...
const ALLOW={
  'query1.finance.yahoo.com':30,'query2.finance.yahoo.com':30,
  'finans.truncgil.com':60,'api.alternative.me':600,
  'feeds.bbci.co.uk':300,'www.aa.com.tr':300,'www.trthaber.com':300,
  'www.bloomberght.com':300,'news.google.com':300,'www.cnbc.com':300
};
const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Allow-Headers':'*'};

export default {
  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') return new Response(null, {headers: CORS});
    const target = new URL(request.url).searchParams.get('url');
    if (!target) return new Response('url parametresi gerekli', {status: 400, headers: CORS});
    let u;
    try { u = new URL(target); } catch { return new Response('gecersiz url', {status: 400, headers: CORS}); }
    const ttl = ALLOW[u.hostname];
    if (u.protocol !== 'https:' || ttl === undefined) return new Response('izin yok', {status: 403, headers: CORS});

    const cache = caches.default;
    const key = new Request(u.toString(), {method: 'GET'});
    let res = await cache.match(key);
    if (!res) {
      const up = await fetch(u.toString(), {
        headers: {'User-Agent': 'Mozilla/5.0 (compatible; BorsaAnalizPro/1.0)', 'Accept': '*/*'},
        cf: {cacheTtl: ttl, cacheEverything: true}
      });
      res = new Response(up.body, up);
      res.headers.set('Cache-Control', `public, max-age=${ttl}`);
      if (up.ok) ctx.waitUntil(cache.put(key, res.clone()));
    }
    const out = new Response(res.body, res);
    Object.entries(CORS).forEach(([k, v]) => out.headers.set(k, v));
    return out;
  }
};
