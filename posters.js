const programme=[];
function loadScript(src){
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.body.append(s)
 })
}
async function loadProgramme(){
 const offline=location.protocol==='file:';
 if(offline)await loadScript('offline.js');
 await Promise.all(Array.from({length:9},async(_,i)=>{
  const base='movies/movie-'+(i+1);
  const image=new Image();
  image.src=offline?offlineMovies[i][1]:base+'.png';
  const title=offline?offlineMovies[i][0]:fetch(base+'.txt').then(r=>{
   if(!r.ok)throw Error(base+'.txt');
   return r.text()
  });
  const [text]=await Promise.all([title,image.decode()]);
  programme[i]={title:text.trim(),image}
 }));
 await loadScript('scene.js')
}
loadProgramme().catch(err=>{
 console.error(err);
 const n=document.querySelector('#notice');n.style.opacity=1;
 n.firstElementChild.textContent='Could not load the cinema programme. Check the files in movies or try the local server.'
});
