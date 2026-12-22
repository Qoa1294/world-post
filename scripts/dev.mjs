import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import {db} from './local.mjs';
import {statSync,readdirSync} from 'node:fs';
const env={DB:db(),LOCAL:true,GENRANK_API_KEY:process.env.GENRANK_API_KEY};
let worker,tick=0;
createServer(async (req,res)=>{
 try{
 const latest=Math.max(...['public','worker'].flatMap(d=>readdirSync(d).filter(f=>f!='index.js').map(n=>statSync(d+'/'+n).mtimeMs)));
 if(!worker||latest>tick){execFileSync('node',['scripts/bundle.mjs']);worker=(await import('../worker/index.js?t='+latest)).default;tick=latest;}
 const buf=[];for await(const ch of req)buf.push(ch);
 if(req.url==="/mobile-preview"){res.writeHead(200,{"Content-Type":"text/html"});res.end('<!doctype html><title>Mobile layout</title><body style="margin:0"><iframe src="/" style="width:390px;height:844px;border:0"></iframe></body>');return;}
 const url=new URL(req.url,'http://'+req.headers.host);
 const r=await worker.fetch(new Request(url,{method:req.method,headers:req.headers,body:buf.length?Buffer.concat(buf):undefined}),env,{waitUntil(p){p.catch(()=>{})}});
 res.writeHead(r.status,Object.fromEntries(r.headers.entries()));res.end(Buffer.from(await r.arrayBuffer()));
 }catch(e){console.error(e.message);res.writeHead(500);res.end('Error')}
}).listen(Number((process.argv.includes('--port')&&process.argv[process.argv.indexOf('--port')+1])||process.env.PORT||4173),'0.0.0.0');
