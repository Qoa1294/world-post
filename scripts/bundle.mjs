import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
const assets={};
for (const file of readdirSync('public')){
 const ext=file.split('.').pop();
 const bytes=readFileSync(join("public",file));
 const type=({webp:'image/webp',svg:'image/svg+xml',woff:'font/woff',css:'text/css; charset=UTF-8',js:'text/javascript; charset=UTF-8',txt:'text/plain; charset=UTF-8'})[ext];
 if(type) assets['/'+file]=[type,bytes.toString('base64')];
}
const worker=readFileSync('worker/handler.mjs','utf8');
writeFileSync('worker/index.js','const assets='+JSON.stringify(assets)+';\nconst shell='+JSON.stringify(readFileSync('public/index.html','utf8'))+';\n'+readFileSync('public/edition.js','utf8')+'\n'+worker);
