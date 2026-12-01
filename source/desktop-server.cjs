// Offline desktop receiver. Serves static application assets from loopback only.
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {spawn}=require('node:child_process');

const host='127.0.0.1';
const port=48765;
const origin=`http://${host}:${port}`;
const receiverPath=path.resolve(process.argv[2]||__dirname,'receiver');
const contentTypes={
  '.html':'text/html; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.wasm':'application/wasm',
  '.txt':'text/plain; charset=utf-8',
};
const assets=new Map();
for(const entry of fs.readdirSync(receiverPath,{withFileTypes:true})){
  const type=contentTypes[path.extname(entry.name)];
  if(entry.isFile()&&type)assets.set('/receiver/'+entry.name,{type,file:path.join(receiverPath,entry.name)});
}
const index=assets.get('/receiver/index.html');
if(!index)throw new Error('Missing receiver/index.html. Extract the entire package before launching.');
assets.set('/receiver/',index);

const server=http.createServer((request,response)=>{
  if(request.headers.host!==`${host}:${port}`){
    response.writeHead(403).end();
    return;
  }
  if(request.method!=='GET'){
    response.writeHead(405,{Allow:'GET'}).end();
    return;
  }
  const pathname=request.url.split('?',1)[0];
  const asset=assets.get(pathname);
  if(!asset){
    response.writeHead(404).end();
    return;
  }
  response.setHeader('Content-Type',asset.type);
  response.setHeader('Cache-Control','no-store');
  response.setHeader('X-Content-Type-Options','nosniff');
  const input=fs.createReadStream(asset.file);
  input.on('error',()=>response.destroy());
  input.pipe(response);
});
server.on('error',error=>{
  console.error(error.code==='EADDRINUSE'?`Port ${port} is in use. Close the other receiver server, then retry.`:error.message);
  process.exitCode=1;
});
server.listen(port,host,()=>{
  const url=origin+'/receiver/?desktop';
  console.log('Open in Chrome or Edge: '+url);
  console.log('Keep this window open while receiving files. Close it to stop the receiver server.');
  if(process.platform==='win32'&&process.env.SCAN_BRIDGE_OPEN_BROWSER==='1'){
    const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{stdio:'ignore',windowsHide:true,detached:true});
    browser.on('error',()=>console.error('Open the URL above manually.'));
    browser.unref();
  }
});
