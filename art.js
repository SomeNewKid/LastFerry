// Original cut-paper artwork. Each strip is painted once on a transparent canvas.
const W=1440,H=810,travel=config.world.length,ground=config.lanes.front;
let c,seed=config.world.seed;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function circle(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
function poly(f,...p){
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill()
}
function line(f,w,...p){
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=f;c.lineWidth=w;c.stroke()
}
function gradient(y,y2,...colors){
 const g=c.createLinearGradient(0,y,0,y2);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function glow(x,y,r,rgb,a){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 for(const [t,k] of [[0,1],[.24,.56],[.6,.18],[1,0]])g.addColorStop(t,'rgba('+rgb+','+a*k+')');
 rect(x-r,y-r,2*r,2*r,g)
}
function cable(color,w,a,b,x,y,dip){
 c.beginPath();c.moveTo(a,b);c.quadraticCurveTo((a+x)/2,(b+y)/2+2*dip,x,y);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
const amber='#ffdb94',black='#080f16',iron='#1b303b',gold='255,184,93';
function sky(width,day=false){
 const tones=day?['#91afc5','#dae6ea','#fffae7']:['#08101e','#233044','#8894a3'];
 rect(0,0,width,H,gradient(0,525,...tones));
}
function sunlight(){
 glow(535,137,405,'255,250,220',.52);circle(535,137,59,'#fffefa')
}
function moonlight(){
 glow(930,169,330,'211,230,255',.55);circle(930,169,73,'#fff5d6')
}
function skyWisps(width){
 for(let i=0;i<100;i++){
  const x=rand()*width,y=rand()*350;
  c.save();c.translate(x,y);c.scale(1,.05+rand()*.1);glow(0,0,80+rand()*420,'56,76,91',rand()*.26);c.restore()
 }
}
function tower(x,y,w,color,spire){
 rect(x,y,w,530-y,color);
 if(spire){
  for(let k=1;k<=4;k++)rect(x+w*.09*k,y-13*k,w*(1-.18*k),14,color);
  rect(x+w*.48,y-105,3,80,color);
  for(let i=-1;i<=1;i++)rect(x+w*.5+i*8-1,y-46,2,37,'#ffebad91')
 }else{
  rect(x+w*.24,y-9,w*.39,10,color);
  if(rand()>.43)rect(x+w*.66,y-32,2,34,color)
 }
 for(let a=x+6;a<x+w-6;a+=9)
  for(let b=y+8;b<493;b+=13)
   if(rand()<.41)rect(a,b,4,6,rand()>.83?'#ffdda5a1':'#b7ced04a')
}
function skyline(width,far){
 for(let x=-10;x<width;){
  const w=rand()*64+31,y=far?178+rand()*198:275+rand()*153;
  tower(x,y,w,far?'#647f8e':'#405d6b',rand()>.86);x+=w-2
 }
 if(!far)for(let x=553;x<width;x+=1120)tower(x,170,106,'#395565',true);
 rect(0,245,width,283,gradient(245,528,'#c1d1d300','#c5d1cd88'))
}
function viaduct(width){
 const f='#304955';
 for(let x=-896;x<width;x+=1200){
  for(const shift of [0,24]){
   cable(f,4,x+shift,201,x+1200+shift,201,172);
   for(let j=0;j<1200;j+=35){
    const u=j/1200;
    line(f,1.35,x+j+shift,201+688*u*(1-u),x+j+shift,391)
   }
   rect(x+shift-8,179,16,346,f);rect(x+shift-11,170,22,12,f);
   rect(x+shift-6,160,12,10,f);circle(x+shift,158,2,amber)
  }
  for(let i=0;i<5;i++)rect(x,190+i*47,26,9,f)
  rect(x-20,405,64,120,f);
 }
 rect(0,390,width,5,f);rect(0,408,width,6,f);
 for(let j=0;j<width;j+=38)line(f,3,j,390,j+19,409,j+38,390);
 for(let j=0;j<width;j+=70){line(f,2,j,390,j,376);circle(j,376,2,amber);glow(j,376,12,gold,.6)}
 rect(0,449,width,72,gradient(449,521,'#adc4c800','#b0c5c9ad'))
}
function docks(width){
 const f='#223946';
 for(let x=1040;x<width;x+=1970){
  poly(f,x-79,479,x+260,479,x+232,515,x-42,515);
  rect(x-4,449,190,32,f);rect(x-14,445,214,5,f);rect(x+14,422,75,24,f);
  rect(x+111,400,36,48,f);rect(x+108,405,42,7,'#956346');
  line(f,3,x+53,447,x+53,377);line(f,1,x-75,478,x+53,380,x+200,464);
  for(let j=0;j<13;j++)rect(x+4+j*14,456,8,11,j===6?iron:amber);
  for(let j=0;j<5;j++)rect(x+20+j*13,426,8,12,amber);
  for(let j=0;j<12;j++)circle(x+j*18,491,3,'#b7c4bc');
  glow(x+67,462,82,gold,.23)
 }
 for(let x=56;x<width;x+=1520){
  rect(x-102,418,220,100,f);poly(f,x-120,420,x-12,374,x+124,420);
  for(let j=0;j<6;j++)rect(x-84+j*33,440,19,32,'#cfa474');

 }
 for(let x=1790;x<width;x+=1030){
  line(f,13,x-64,519,x,347,x+62,519);line(f,7,x,347,x+199,241,x-104,326,x,347);
  line(f,2,x+198,243,x+198,385,x+193,392,x+201,395);
  rect(x-39,326,76,36,f);rect(x-24,331,41,14,amber);
  for(let j=0;j<9;j++)line(f,3,x+21*j,347-11*j,x+21*j,297-6*j,x+21*j+21,336-11*j)
 }
 rect(0,509,width,20,'#445e68')
}
// Cache a separate pool of light using the lamp's world transform.
const lampLights=[];
function lamp(x,reflections){
 const base=c,t=c.getTransform(),centre=t.a*x+t.e;
 const light=surface(540,710);
 light.translate(270-centre,0);light.transform(t.a,0,0,t.d,t.e,t.f);
 drawLamp(x,false);
 c=light;drawLamp(x,true);
 if(reflections)reflections();
 c=base;
 lampLights.push({centre,light})
}
function drawLamp(x,lit){
 const y=315;
 if(lit)glow(x,y,267,gold,.37);
 if(lit)poly(gradient(y,640,'#ffe6a784','#ffd59108'),x-16,y,x+16,y,x+162,652,x-157,652);
 // Keep the post on the scenery layer, behind shopfronts even at night.
 if(!lit){
  rect(x-62,286,9,352,black);rect(x-69,575,23,63,black);rect(x-75,624,35,14,black);
  line(black,6,x-59,313,x-54,280,x-45,269,x-12,269,x,281,x,295);
  line(black,3,x-55,335,x-25,273);
  poly(black,x-27,299,x-6,287,x+6,287,x+27,299)
 }
 poly(lit?'#fff3bd':'#68727a',x-17,299,x+17,299,x+12,329,x-12,329);
 for(let s of [-1,1])line(black,3,x+18*s,298,x+12*s,330);
 rect(x-15,328,30,5,black);if(!lit)return;glow(x,313,81,gold,.78);glow(x,315,32,'255,244,183',.82)
}
function storefront(x,tickets){
 c.save();c.translate(x+153,0);
 const trim='#b19970',slate='#263c45',shade='#322a29';
 // Stepped roof, brass pinstripes and a small station clock.
 rect(-153,400,306,210,black);
 poly(black,-181,411,-143,371,-99,371,-87,359,87,359,99,371,143,371,181,411);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  for(let j=0;j<3;j++)rect(102,380+7*j,38+j*7,2,slate);
  rect(102,398,56,2,trim);
  rect(135,430,11,166,iron);rect(136,432,1,160,trim);
  c.restore()
 }
 rect(-101,364,202,42,iron);rect(-99,366,198,38,trim);rect(-97,368,194,34,black);
 c.textAlign='center';c.font='bold 22px Georgia';c.fillStyle=amber;
 c.fillText(tickets?'T I C K E T S':'C U S T O M S',0,393);
 circle(0,340,26,black);circle(0,340,21,trim);circle(0,340,19,amber);
 for(let j=0;j<12;j++)circle(16*Math.sin(j*Math.PI/6),340-16*Math.cos(j*Math.PI/6),1.2,shade);
 rect(-182,411,364,6,slate);rect(-174,417,348,2,trim);rect(-163,419,326,9,black);
 // Backlit transoms and three recessed bays.
 for(const mid of [-88,0,88]){
  const a=mid-39;
  rect(a,435,78,100,gradient(435,535,'#97633e','#ffe0a0','#efa959'));
  for(let j=0;j<3;j++)line(shade,2,a+j*26,435,a+j*26+13,456,a+j*26+26,435);
  rect(a,455,78,5,black);
  if(mid){
   rect(a,501,78,4,shade);
   for(let j=0;j<7;j++)rect(a+5+j*6,501,5,-(10+(j*7+mid+100)%14),shade);
   for(let j=0;j<3;j++)rect(a+38+j*4,526-j*8,35-j*4,7,shade);
   rect(mid-2,460,4,75,black)
  }else{
   line(shade,2,0,460,0,474);poly(shade,-16,481,-7,473,7,473,16,481);
   circle(0,484,4,'#fff4cb');glow(0,488,36,gold,.7);
   rect(-34,517,15,18,shade);line(shade,2,-27,518,-22,504);
   rect(17,530,20,5,shade);circle(27,529,7,shade)
  }
  rect(a,552,78,42,slate);rect(a+2,554,74,38,black);rect(a+6,558,66,30,iron);
  poly(trim,mid-5,573,mid,568,mid+5,573,mid,578)
 }
 rect(-143,535,286,9,slate);rect(-144,535,288,2,trim);
 rect(-159,601,318,9,iron);glow(0,478,193,gold,.17);
 // Window light caught in the wet paving, without changing the scene's random seed.
 for(let j=0;j<85;j++){
  const d=j/85;c.globalAlpha=.32*(1-d);
  rect(Math.sin(j*71)*109-16,611+d*60,8+(j*17)%43,1.5,amber)
 }
 c.restore()
}
const {quayShift,offices:quayOffices}=config.fixtures;
function quay(width){
 c.save();c.translate(quayShift,0);
 width-=quayShift;
 // The railing stands behind the walking surface.
 for(let x=0;x<width;x+=156){
  rect(x-4,529,8,94,iron);circle(x,527,6,iron);
  cable(iron,3,x,536,x+156,536,20);cable(iron,2,x,561,x+156,561,20)
 }
 rect(0,607,width,203,gradient(607,805,'#354650','#0b141f','#050a0f'));
 rect(0,607,width,2,'#86948e');
 for(let i=0;i<4200;i++)rect(rand()*width,609+rand()*100,rand()*50,.4+rand()*1.8,'#07141f70');
 for(let x=860;x<width;x+=940){
  lamp(x,()=>{
  for(let j=0;j<230;j++){
   const d=rand();rect(x-112+rand()*184,608+93*d,4+rand()*64,rand()*2+.3,'rgba(255,203,123,'+rand()*.58*(1-d)+')')
  }
  })
 }
 for(let x=0;x<width;x+=136)line('#060f19',2,x,610,x-47,701);
 for(const [x,label] of [[212,'PIER  7'],[2450,'EAST  QUAY']]){
  rect(x-7,397,13,215,black);rect(x-100,376,200,54,black);rect(x-96,380,192,46,'#8b826d');rect(x-94,382,188,42,'#10232a');
  c.textAlign='center';c.font='bold 23px Georgia';c.fillStyle='#ebd4a1';c.fillText(label,x,411)
 }
 c.restore();
 for(const x of quayOffices)storefront(x,x===quayOffices[2]);
}
function foreground(width){
 const f='#050a10';
 for(let x=35;x<width;x+=1340){
  rect(x-19,0,38,715,f);rect(x-28,624,56,93,f);
  line(f,25,x,215,x+198,-10);line(f,22,x,161,x-165,-5);
  rect(x-37,97,74,14,f);rect(x-29,400,58,10,f);
  for(let i=0;i<9;i++)circle(x+10,50+i*52,3,'#22303a');
  cable(f,5,x,2,x+1340,0,59);cable(f,3,x,1,x+1340,0,80);
  for(let j=0;j<6;j++)line(f,2,x+74+j*7,14,x+74+j*7,60+rand()*118);
  for(let j=0;j<3;j++){
   const p=x+890+j*93;
   rect(p,552,8,158,f);line(f,5,p,552,p+93,552,p+93,710);
   for(let k=0;k<6;k++)line(f,1,p+15*k,554,p+15*k,705)
  }
 }
 for(let x=120;x<width;x+=474){
  rect(x-13,604,26,113,f);rect(x-22,595,44,15,f);
  cable(f,8,x,619,x+474,619,82)
 }
 rect(0,698,width,112,gradient(698,785,'#050a10','#05090d'))
}
