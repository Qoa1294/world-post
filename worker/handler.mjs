const json=(x,status=200,headers={})=>new Response(JSON.stringify(x),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...headers}});
const fail=(n=400)=>json({error:n},n);
const dateLimit=30*86400000;
const ongoing=new Map();
const code=()=>crypto.randomUUID().replaceAll('-','');
const isRegion=i=>Number.isInteger(i)&&i>=0&&i<3;
function clean(x,max=160){return typeof x==='string'&&Array.from(x).length<=max&&!/[\u0000-\u0008\u000b-\u001f\u007f]/u.test(x)?x.trim():null}
function collect(feed,r){
 if(!Array.isArray(feed.results)||feed.meta?.partial===true)throw Error('incomplete');
 const result={};
 for(const row of feed.results){
   const t=topics.findIndex((_,i)=>slug(i,r)===row.question?.slug);
   if(t<0||row.question.status==='retired'||!/^\d{4}-\d\d-\d\d$/.test(row.week_start)||!Array.isArray(row.responses)) continue;
   const models=new Map();
   for(const m of row.responses){
     if(m.status!=='ok'||!m.model_id||!Array.isArray(m.entities))continue;
     models.set(m.model_id,new Set(m.entities.filter(x=>x.role==='answer'&&x.name).map(x=>norm(x.name))));
   }
   if(!models.size)continue;
   const byId={};
   for (const it of items.filter(x=>x.t===t)){
    const aliases=it.a.map(norm);byId[it.id]=[...models.values()].filter(model=>aliases.some(a=>model.has(a))).length;
   }
   result[t]={date:row.week_start,n:models.size,byId};
 }
 if(!Object.keys(result).length) throw Error('no data');
 return result;
}
async function readRegion(env,r,stamp){
 const cache=await env.DB.prepare('SELECT data,stamp FROM editions WHERE region=?').bind(languages[r]).first();
 const cached=cache?JSON.parse(cache.data):null;
 if (cache&&stamp-cache.stamp<6*3600*1000)return {data:cached,cached:true};
 if (!env.GENRANK_API_KEY)return {data:cached,stale:true};
 if(ongoing.has(r))return ongoing.get(r);
 const pending=(async()=>{
   try{
    const slugs=topics.map((_,i)=>i===1&&r===1?null:slug(i,r)).filter(Boolean).join(',');
    const res=await fetch('https://www.genrank.com/api/v2/questions/results?language='+languages[r]+'&slugs='+slugs,{headers:{Authorization:'Bearer '+env.GENRANK_API_KEY,Accept:'application/json'},signal:AbortSignal.timeout(7200),redirect:'error'});
    if(!res.ok)throw Error('source');
    const data=collect(await res.json(),r);
    await env.DB.prepare('INSERT INTO editions(region,data,stamp) VALUES(?,?,?) ON CONFLICT(region) DO UPDATE SET data=excluded.data,stamp=excluded.stamp').bind(languages[r],JSON.stringify(data),stamp).run();
    return {data};
   }catch{return {data:cached,stale:true}}finally{ongoing.delete(r)}
 })();
 ongoing.set(r,pending);return pending;
}
async function api(request,url,env,ctx){
 const {pathname:p}=url;const method=request.method;
 const stamp=Date.now();
 if(method==='GET'&&p==='/api/edition'){
   if(!env.DB)return fail(503);
   const regions=await Promise.all([0,1,2].map(r=>readRegion(env,r,stamp)));
   return json({regions},200,{'cache-control':regions.some(x=>x.stale)?'private,max-age=90':'private,max-age=1800'});
 }
 if(!env.DB)return fail(503);
 const match=p.match(/^\/api\/post\/([a-f0-9]{32})(\/reply)?$/);
 if(method==='GET'&&match&&!match[2]){
   const row=await env.DB.prepare('SELECT payload,reply,created FROM postcards WHERE id=? AND created>?').bind(match[1],stamp-dateLimit).first();
   if(!row)return fail(404);
   return json({...JSON.parse(row.payload),created:row.created,reply:row.reply?JSON.parse(row.reply):null});
 }
 if(!['POST','DELETE'].includes(method))return fail(404);
 if(request.headers.get('sec-fetch-site')==='cross-site'||(!env.LOCAL&&request.headers.get('origin')&&request.headers.get('origin')!==url.origin))return fail(403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return fail(415);
 if(Number(request.headers.get('content-length'))>4096)return fail(413);
 let b;try{const raw=await request.text();if(raw.length>4096)return fail(413);b=JSON.parse(raw)}catch{return fail()}
 if(!b||typeof b!=='object')return fail();
 if(p==='/api/post'&&method==='POST'){
  if(!lookup(b.item)||![b.from,b.to,b.lang].every(isRegion)||b.from===b.to||clean(b.note)===null)return fail();
  const id=code(),owner=code();
  const payload={item:b.item,from:b.from,to:b.to,lang:b.lang,note:clean(b.note)};
  await env.DB.prepare('INSERT INTO postcards(id,owner,payload,created) VALUES (?,?,?,?)').bind(id,owner,JSON.stringify(payload),stamp).run();
  ctx.waitUntil(env.DB.prepare('DELETE FROM postcards WHERE created<?').bind(stamp-dateLimit).run().catch(()=>{}));
  return json({id,owner,created:stamp},201);
 }
 if(match&&method==='DELETE'&&!match[2]&&/^[a-f0-9]{32}$/.test(b.owner)){
  const status=await env.DB.prepare('DELETE FROM postcards WHERE id=? AND owner=?').bind(match[1],b.owner).run();
  return status.meta.changes?json({ok:true}):fail(404);
 }
 if(match&&match[2]&&method==='POST'){
   if(!isRegion(b.reaction)||clean(b.note)===null||!(b.gift===null||lookup(b.gift)))return fail();
   const reply={reaction:b.reaction,note:clean(b.note),gift:b.gift,created:stamp};
   const write=await env.DB.prepare('UPDATE postcards SET reply=? WHERE id=? AND reply IS NULL AND created>?').bind(JSON.stringify(reply),match[1],stamp-dateLimit).run();
   return write.meta.changes?json(reply,201):fail(409);
 }
 return fail(404);
}
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const brand='너희 나라에서도 유명해?';
function page(url){
 const p=url.pathname;
 const mail=/^\/p\/[a-f0-9]{32}$/.test(p);
 const it=lookup(p.split('/')[2]);
 const main=p==='/'||p==='/passport'||p==='/mail';
 if(!main&&!mail&&!(it&&p==='/discover/'+it.id))return new Response('404',{status:404});
 const title=it?it.n[0]+' · '+brand:mail?'문화 엽서가 도착했어요!':brand;
 const desc=it?question[it.t][0]+' · '+['한국','일본','북미'].map((c,r)=>c+' '+(it.r[r]===null?'자료 없음':it.r[r]?it.r[r]+'위':'10위 밖')).join(' · ')+' | GenRank.com AI 추천 기록':"한국, 일본, 북미의 AI 추천을 비교하고 친구와 문화 엽서를 주고받아요.";
 const content=(it?[it]:featured).map(x=>'<article><a href="/discover/'+x.id+'"><strong>'+esc(x.n[0])+'</strong> · '+question[x.t][0]+'</a><p>'+x.r.map((v,i)=>v===null?'':('<a href="'+sourceURL(x.t,i)+'">'+['한국','일본','북미'][i]+' '+(v?v+'위':'10위 밖')+' · '+(i?'2026.12':'2026.12.20')+'</a>')).filter(Boolean).join(' / ')+'</p></article>').join('');
 const html=shell.replaceAll('@@TITLE@@',esc(title)).replaceAll('@@DESC@@',esc(desc)).replaceAll('@@ORIGIN@@',esc(url.origin)).replaceAll('@@IMAGE@@',it?'/topic-'+it.t+'.webp':'/stamps.webp').replace('@@CARDS@@',mail?'':content);
 return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','x-content-type-options':'nosniff','referrer-policy':'no-referrer','cache-control':'no-cache','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'self'",...(mail||p==='/mail'||p==='/passport'?{'x-robots-tag':'noindex, nofollow'}:{})}});
}
export default {async fetch(req,env,ctx){
 const u=new URL(req.url),p=u.pathname;
 if(p.startsWith('/api/')){try{return await api(req,u,env,ctx)}catch{return fail(503)}}
 if(!['GET','HEAD'].includes(req.method))return fail(405);
 if(p==='/robots.txt')return new Response('User-agent: *\nAllow: /\nDisallow: /p/\nDisallow: /api/\nSitemap: '+u.origin+'/sitemap.xml');
 if(p==='/sitemap.xml')return new Response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...items.map(it=>'/discover/'+it.id)].map(z=>'<url><loc>'+u.origin+z+'</loc></url>').join('')+'</urlset>',{headers:{'content-type':'application/xml'}});
 if(Object.hasOwn(assets,p)){const [type,body]=assets[p];return new Response(Uint8Array.from(atob(body),x=>x.charCodeAt(0)),{headers:{'content-type':type,'cache-control':type.startsWith('image')||type.startsWith('font')?'public,max-age=86400':'no-cache'}})}
 return page(u);
}};
export {collect};
