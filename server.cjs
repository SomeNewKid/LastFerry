// Local game and poster server. No npm dependencies.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const types={'.js':'text/javascript','.html':'text/html','.txt':'text/plain','.png':'image/png','.mp3':'audio/mpeg'};
const url='http://127.0.0.1:48742/';
http.createServer((req,res)=>{
 const file=req.url.split('?')[0];
 const game=file==='/Night-on-the-Docks.mp3'||/^\/(?:[a-z]+\.js|index\.html|movies\/movie-[1-9]\.(?:txt|png))$/.test(file);
 const src=file==='/'?'index.html':(file==='/vendor/three/three.min.js'||game)?file.slice(1):null;
 if(!src||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return}
 fs.readFile(path.join(__dirname,src),(err,data)=>{
  if(err){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':types[path.extname(src)],'Cache-Control':'no-store'});
  res.end(data)
 })
}).listen(48742,'127.0.0.1',()=>console.log('Last Ferry is running at '+url+'  Press Ctrl+C to stop.'));
