import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = fileURLToPath(new URL('..', import.meta.url));
const pipeline = join(root, 'src/apply-editor-export-pipeline.mjs');
const backupScript = join(root, 'src/backup-clock.mjs');
const marketRefreshScript = join(root, 'src/fetch-public-data.mjs');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.jpg':'image/jpeg', '.png':'image/png', '.json':'application/json' };
const json = (res,status,payload) => { res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(payload)); };
const readBody = req => new Promise((resolveBody,reject)=>{let data='';req.on('data',chunk=>data+=chunk);req.on('end',()=>resolveBody(data));req.on('error',reject);});
const runPipeline = exportPath => new Promise((resolveRun,reject)=>{const child=spawn(process.execPath,[pipeline,exportPath],{cwd:root,env:process.env});let out='',err='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d);child.on('error',reject);child.on('close',code=>code===0?resolveRun({out,err}):reject(new Error(err||out||`exit ${code}`)));});
const runBackup = () => new Promise((resolveRun,reject)=>{const child=spawn(process.execPath,[backupScript],{cwd:root,env:process.env});let out='',err='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d);child.on('error',reject);child.on('close',code=>code===0?resolveRun({out,err}):reject(new Error(err||out||`exit ${code}`)));});
const runMarketRefresh = () => new Promise((resolveRun,reject)=>{const child=spawn(process.execPath,['--env-file=.env',marketRefreshScript],{cwd:root,env:process.env});let out='',err='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d);child.on('error',reject);child.on('close',code=>code===0?resolveRun({out,err}):reject(new Error(err||out||`exit ${code}`)));});
const server = createServer(async (req,res)=>{
  const pathname = new URL(req.url,'http://localhost').pathname;
  if(req.method==='GET' && pathname==='/api/data'){
    try { const data=JSON.parse(await readFile(join(root,'data/latest.json'),'utf8')); return json(res,200,{ok:true,data}); }
    catch(error){ return json(res,404,{ok:false,error:'Локальный snapshot data/latest.json не найден'}); }
  }
  if(req.method==='POST' && pathname==='/api/refresh-market'){
    try { const result=await runMarketRefresh(); const data=JSON.parse(await readFile(join(root,'data/latest.json'),'utf8')); return json(res,200,{ok:true,data,result}); }
    catch(error){ return json(res,500,{ok:false,error:error.message}); }
  }
  if(req.method==='POST' && pathname==='/api/apply'){
    try { const payload=JSON.parse(await readBody(req)); const dir=join(root,'data/editor-exports'); await mkdir(dir,{recursive:true}); const path=join(dir,`editor-export-${Date.now()}.json`); await writeFile(path,JSON.stringify(payload,null,2)); const result=await runPipeline(path); return json(res,200,{ok:true,result}); }
    catch(error){ return json(res,500,{ok:false,error:error.message}); }
  }
  if(req.method==='POST' && pathname==='/api/save'){
    try { const payload=JSON.parse(await readBody(req)); const dir=join(root,'data/editor-saves'); await mkdir(dir,{recursive:true}); const path=join(dir,`editor-save-${Date.now()}.json`); await writeFile(path,JSON.stringify(payload,null,2)); return json(res,200,{ok:true,path}); }
    catch(error){ return json(res,500,{ok:false,error:error.message}); }
  }
  if(req.method==='POST' && pathname==='/api/backup'){
    try { const result=await runBackup(); return json(res,200,{ok:true,result}); }
    catch(error){ return json(res,500,{ok:false,error:error.message}); }
  }
  const requested = pathname === '/' ? '/editor/index.html' : pathname;
  const file = normalize(join(root, requested));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end('Forbidden'); }
  try { const body=await readFile(file); res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream','Cache-Control':'no-store'}); res.end(body); }
  catch { res.writeHead(404); res.end('Not found'); }
});
const port=Number(process.env.EDITOR_PORT??5177); server.listen(port,'127.0.0.1',()=>console.log(`Divoom Screen Builder: http://127.0.0.1:${port}/`));
