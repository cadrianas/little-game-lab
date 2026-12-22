import {mkdirSync,readFileSync,writeFileSync,copyFileSync,existsSync} from 'node:fs';
mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true});
const files=['index.html','style.css','game.js','puzzle.js'];const assets=Object.fromEntries(files.map(f=>['/'+f,readFileSync(f,'utf8')]));
// Retain collection navigation locally; deployed notebook is self-contained.
assets['/index.html']=assets['/index.html'].replace('<a href="../index.html">← Little Game Lab</a>','<a href="/">Little Window</a>').replace('<a href="../one-more-cup/index.html">One More Cup ↗</a>','<span>THE PICTURE NOTEBOOK</span>');
writeFileSync('dist/server/index.js',`const assets=${JSON.stringify(assets)}; export default {async fetch(request){const path=new URL(request.url).pathname;const name=path==='/'?'/index.html':path;const body=assets[name];return new Response(body||'Not found',{status:body?200:404,headers:{'Content-Type':name.endsWith('.css')?'text/css':name.endsWith('.js')?'application/javascript':'text/html; charset=utf-8'}})}};`);
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
console.log('Built standalone worker.');
