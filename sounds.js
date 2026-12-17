// Music stays on its own HTML audio element. Only environmental audio uses this bus.
function createEnvironmentAudio(volume){
 let ctx,master,bed,drizzle,splashes,level=0;
 const shoes=[];
 // A leather heel, followed by a softer sole contact and a short scuff.
 function makeStep(){
  const rate=ctx.sampleRate;
  const buffer=ctx.createBuffer(1,Math.ceil(.21*rate),rate);
  const samples=buffer.getChannelData(0);
  const sole=.046+Math.random()*.019;
  const pitch=105+Math.random()*20;
  let low=0,mid=0,high=0;
  const filter=hz=>1-Math.exp(-2*Math.PI*hz/rate);
  const bass=filter(210),body=filter(930),edge=filter(4200);
  for(let i=0;i<samples.length;i++){
   const t=i/rate,u=Math.max(0,t-sole);
   const noise=2*Math.random()-1;
   low+=bass*(noise-low);mid+=body*(noise-mid);high+=edge*(noise-high);
   const heel=Math.min(1,t*1800)*Math.exp(-t*52);
   const toe=Math.min(1,u*440)*Math.exp(-u*37);
   const thud=Math.sin(2*Math.PI*pitch*t+.9*(1-Math.exp(-90*t)));
   samples[i]=heel*(.24*thud+.95*low+.52*(mid-low))
             +.45*(high-mid)*Math.exp(-t*180)
             +toe*(.64*low+.43*mid+.15*(high-mid))
  }
  return buffer
 }
 function footstep(motion,distanceGain=1){
  if(!master||ctx.state!=='running'||!Number(volume.value))return;
  const source=ctx.createBufferSource(),weight=ctx.createGain();
  source.buffer=shoes[Math.floor(Math.random()*shoes.length)];
  source.playbackRate.value=.95+.1*Math.random();
  weight.gain.value=.42*distanceGain*(.28+.52*motion);
  source.connect(weight).connect(master);
  source.start()
 }
 function fade(node,target){
  const gain=node.gain,now=ctx.currentTime;
  gain.cancelAndHoldAtTime(now);
  gain.linearRampToValueAtTime(target,now+.08)
 }
 function mixRain(){
  fade(bed,.46*level**1.45);
  fade(drizzle,.55*Math.sqrt(level));
  fade(splashes,.58*level**1.7)
 }
 // A six-cylinder four-stroke at 1,440 rpm fires 72 times per second.
 // Synthesize four seconds of uneven exhaust pulses and filtered mechanical noise.
 function engineSound(){
  const rate=ctx.sampleRate,tau=2*Math.PI;
  const buffer=ctx.createBuffer(1,4*rate,rate),samples=buffer.getChannelData(0);
  let rumble=0,rattle=0;
  for(let i=0;i<samples.length;i++){
   const t=i/rate,turn=tau*t/4;
   const phase=72*tau*t+.48*Math.sin(turn*3)+.15*Math.sin(turn*11);
   const firing=phase/tau;
   const pulse=Math.exp(-5*(firing%1));
   const noise=Math.random()*2-1;
   rumble+=.055*(noise-rumble);
   rattle+=.31*(noise-rattle);
   const exhaust=.35*Math.sin(phase)+.21*Math.sin(2*phase+.6)
                +.12*Math.sin(3*phase+1)+.06*Math.sin(5*phase);
   const uneven=1+.14*Math.sin(phase/6)+.09*Math.sin(phase/3);
   const seam=Math.min(1,i/200,(samples.length-1-i)/200);
   samples[i]=uneven*exhaust+seam*(rumble*1.15+(rattle-rumble)*(.16+.68*pulse))
  }
  return buffer
 }
 let engineBuffer;
 function makeEngine(){
  const source=ctx.createBufferSource(),pan=ctx.createStereoPanner(),gain=ctx.createGain();
  engineBuffer??=engineSound();
  source.buffer=engineBuffer;source.loop=true;gain.gain.value=0;
  source.connect(pan).connect(gain).connect(master);
  source.start();
  return {source,pan,gain}
 }
 let engine;
 function carDistance(dx){
  if(!master)return;
  const distance=Math.abs(dx);
  if(distance>=720){
   if(engine){
    fade(engine.gain,0);
    engine.source.stop(ctx.currentTime+.1);
    engine=null
   }
   return
  }
  if(!engine)engine=makeEngine();
  const side=Math.tanh(dx/260);
  const proximity=(1-(distance/720)**2)**2/Math.sqrt(1+(distance/240)**2);
  fade(engine.gain,.288*proximity);
  engine.pan.pan.setTargetAtTime(.78*side,ctx.currentTime,.06);
  engine.source.playbackRate.setTargetAtTime(1+.055*side,ctx.currentTime,.06)
 }
 // Each layer loops on a different period. Wrap drop tails across the buffer seam.
 function layer(seconds,dropsPerSecond,low,high){
  const rate=ctx.sampleRate,frames=Math.round(rate*seconds);
  const buffer=ctx.createBuffer(2,frames,rate);
  const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
  if(!dropsPerSecond){
   for(let i=0;i<frames;i++){
    left[i]=Math.random()-.5;
    right[i]=Math.random()-.5
   }
  }else{
   for(let j=0;j<seconds*dropsPerSecond;j++){
    const start=Math.floor(Math.random()*frames),pan=Math.random()*Math.PI/2;
    const strength=.08+.42*Math.random()**3;
    const l=strength*Math.cos(pan),r=strength*Math.sin(pan);
    const decay=Math.exp(-1/(rate*(.003+Math.random()*.011)));
    let amplitude=1;
    for(let i=0;amplitude>.006;i++){
     const k=(start+i)%frames;
     const sample=(Math.random()*2-1)*amplitude*Math.min(1,i/(rate*.0008));
     left[k]+=sample*l;right[k]+=sample*r;
     amplitude*=decay
    }
   }
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;source.loop=true;gain.gain.value=0;
  const hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter();
  hp.type='highpass';hp.frequency.value=low;hp.Q.value=-3;
  lp.type='lowpass';lp.frequency.value=high;lp.Q.value=-3;
  source.connect(hp).connect(lp).connect(gain).connect(master);
  source.start();
  return gain
 }
 function activate(){
  if(!ctx){
   ctx=new AudioContext();
   master=ctx.createGain();
   master.gain.value=volume.value/100;
   master.connect(ctx.destination);
   for(let i=0;i<6;i++)shoes.push(makeStep());
   bed=layer(5.3,0,110,3600);
   drizzle=layer(11.7,42,950,7600);
   splashes=layer(7.9,240,360,5300);
   mixRain()
  }
  if(ctx.state==='suspended')ctx.resume()
 }
 for(const event of ['pointerdown','click','keydown'])window.addEventListener(event,activate);
 volume.oninput=()=>{if(master)fade(master,volume.value/100)};
 return {footstep,carDistance,setRain(intensity){
  if(level===intensity)return;
  level=intensity;
  if(master)mixRain()
 }}
}
