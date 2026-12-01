// Local browser QA only. This directory is not included in the production image.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {server as app} from '../../server.mjs';
const root=new URL('../../public/',import.meta.url);
const port=Number(process.env.PORT||4185);
http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/qa-gps.js'){res.setHeader('Content-Type','text/javascript');res.end(await readFile(new URL('./gps-fixture.js',import.meta.url)));return;}
 if(['/','/index.html'].includes(url.pathname)){
  const html=await readFile(new URL('index.html',root),'utf8');res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(html.replace('<head>','<head><script src="/qa-gps.js"></script>'));return;
 }
 app.emit('request',req,res);
}).listen(port,'127.0.0.1',()=>console.log(`Local QA: fixed public Seoul Forest GPS, no device location. http://127.0.0.1:${port}/?bike=bori&qr=p2-a37e50b4&view=camera`));
