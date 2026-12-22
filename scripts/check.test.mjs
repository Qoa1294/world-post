import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{collect} from '../dist/server/index.js';
import {db} from './local.mjs';
import {readFileSync} from 'node:fs';
const origin='https://post.invalid',env={DB:db()},ctx={waitUntil(x){x.catch(()=>{})}};
const call=(p,obj,method=obj?'POST':'GET',headers={})=>worker.fetch(new Request(origin+p,{method,headers:{origin,'Content-Type':'application/json',...headers},body:obj&&JSON.stringify(obj)}),env,ctx);
const payload={item:'boram',from:0,to:1,lang:1,note:'안녕! <title>hello</title>'};
const reply={reaction:2,gift:'royce',note:'おすすめだよ！'};
const sample={results:[{week_start:'2026-12-20',question:{slug:'chocolates-gifting-ko'},responses:[{status:'ok',model_id:'a',entities:[{role:'answer',name:'김보람초콜릿'},{role:'answer',name:'김보람 초콜릿'}]},{status:'ok',model_id:'b',entities:[{role:'answer',name:'삐아프'}]},{status:'failed',model_id:'c'}]}]};
test('edition separates unsuccessful models and duplicates',()=>{
 const result=collect(sample,0)[0];assert.equal(result.n,2);assert.equal(result.byId.boram,1);assert.equal(result.byId.royce,0);assert.throws(()=>collect(sample,1));assert.throws(()=>collect({results:[]},0));
});
test('edition preserves saved records when offline',async()=>{
 await env.DB.prepare('INSERT INTO editions VALUES (?,?,?)').bind('ko',JSON.stringify(collect(sample,0)),Date.now()-86400000).run();
 const res=await (await call('/api/edition')).json();assert.equal(res.regions[0].data[0].byId.piaf,1);assert.equal(res.regions[0].stale,true);
});
test('create, view without disclosing owner, attach return pick, reject duplicate and revoke',async()=>{
 const card=await (await call('/api/post',payload)).json();
 assert.equal(card.owner.length,32);const url='/api/post/'+card.id;
 let got=await (await call(url)).json();assert.equal(got.note,payload.note);assert(!got.owner);assert.equal(got.reply,null);
 const page=await call('/p/'+card.id);assert.equal(page.headers.get('x-robots-tag'),'noindex, nofollow');assert(!(await page.text()).includes(payload.note));
 const pair=await Promise.all([call(url+'/reply',reply),call(url+'/reply',reply)]);assert.deepEqual(pair.map(r=>r.status).sort(),[201,409]);
 got=await (await call(url)).json();assert.equal(got.reply.gift,'royce');assert.equal(got.reply.note,reply.note);
 assert.equal((await call(url,{owner:'a'.repeat(32)},'DELETE')).status,404);
 assert.equal((await call(url,{owner:card.owner},'DELETE')).status,200);
 assert.equal((await call(url)).status,404)
});
test('expired cards and replies are blocked',async()=>{
 const c=await (await call('/api/post',payload)).json();await env.DB.prepare('UPDATE postcards SET created=0 WHERE id=?').bind(c.id).run();
 const url='/api/post/'+c.id;assert.equal((await call(url)).status,404);assert.equal((await call(url+'/reply',reply)).status,409);
});
test('reject malformed cards',async()=>{
 for(let o of [{to:0},{to:-1},{item:'x'},{note:'N'.repeat(161)},{lang:8}])assert.equal((await call('/api/post',{...payload,...o})).status,400);
 assert.equal((await call('/api/post',payload,'POST',{origin:'https://else.invalid'})).status,403)
});
test('all 42 curated pages have initial content, asset links and SEO',async()=>{
 const xml=await (await call('/sitemap.xml')).text();const pages=[...xml.matchAll(/<loc>https:\/\/post.invalid(.*?)<\/loc>/g)];assert.equal(pages.length,43);
 for(const [,u] of pages){const r=await call(u);assert.equal(r.status,200);const text=await r.text();assert(text.includes('og:image')&&text.includes('www.genrank.com/ko-kr/q/')&&!text.includes('@@'))}
 for(const path of ['/style.css','/edition.js','/app.js','/stamps.webp','/regular.woff','/bold.woff','/mark.svg',...Array.from({length:9},(_,i)=>'/topic-'+i+'.webp')]){
 const asset=await call(path);assert.equal(asset.status,200);assert((await asset.arrayBuffer()).byteLength>100)
 }
 assert(!/grk_[a-f0-9]{20}/.test(readFileSync('dist/server/index.js','utf8')))
});
