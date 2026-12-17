// Rebuild the optional double-click edition after changing the server assets.
const fs=require('node:fs'),path=require('node:path');
const movies=Array.from({length:9},(_,i)=>{
 const base=path.join(__dirname,'movies','movie-'+(i+1));
 return [fs.readFileSync(base+'.txt','utf8').trim(),'data:image/png;base64,'+fs.readFileSync(base+'.png').toString('base64')]
});
fs.writeFileSync(path.join(__dirname,'offline.js'),'window.offlineMovies='+JSON.stringify(movies)+';');
