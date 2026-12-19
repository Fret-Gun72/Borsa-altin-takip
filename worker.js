// Cloudflare Worker: CORS proxy (yalnızca izinli alan adları, 20 sn önbellek)
const ALLOW=['query1.finance.yahoo.com','query2.finance.yahoo.com','finans.truncgil.com','api.alternative.me','news.google.com','data-api.binance.vision','biquote.io'];
const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Allow-Headers':'*'};
export default{async fetch(req,env,ctx){
if(req.method==='OPTIONS')return new Response(null,{headers:CORS});
const t=new URL(req.url).searchParams.get('url');
if(!t)return new Response('url parametresi gerekli',{status:400,headers:CORS});
let u;try{u=new URL(t)}catch{return new Response('Geçersiz URL',{status:400,headers:CORS})}
if(u.protocol!=='https:'||!ALLOW.includes(u.hostname))return new Response('İzin verilmeyen alan adı',{status:403,headers:CORS});
const cache=caches.default,key=new Request(u.toString());let r=await cache.match(key);
if(!r){const o=await fetch(u.toString(),{headers:{'User-Agent':'Mozilla/5.0 (compatible; BorsaPro/1.0)','Accept':'*/*'}});
r=new Response(o.body,{status:o.status,headers:{'Content-Type':o.headers.get('Content-Type')||'text/plain','Cache-Control':'public, max-age=20'}});
if(o.ok)ctx.waitUntil(cache.put(key,r.clone()))}
const out=new Response(r.body,r);Object.entries(CORS).forEach(([k,v])=>out.headers.set(k,v));return out}};
