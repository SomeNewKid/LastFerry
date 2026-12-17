// Night street. Like the quay, all four strips are drawn once, in world coordinates.
const neon='#ff8867',cream='#ffdf9b',brick='#392e35';
function lettering(text,x,y,size,color=cream){
 c.fillStyle=color;c.font='bold '+size+'px Georgia';c.textAlign='center';c.fillText(text,x,y)
}
function rooftops(width){
 for(let x=-30;x<width;){
  const w=90+rand()*120,y=228+rand()*143;
  rect(x,y,w,530-y,'#354955');rect(x-5,y,w+10,7,'#263c47');
  for(let i=x+13;i<x+w-18;i+=26)for(let j=y+23;j<510;j+=36){
   rect(i,j,13,21,rand()>.66?'#c5ac83':'#243945');rect(i,j+7,13,2,'#465561')
  }
  rect(x+14,y-29,13,31,iron);
  if(rand()>.43){
   const a=x+w*.59;
   line(iron,4,a-19,y,a+19,y-37,a+19,y,a-19,y-37,a-19,y);
   rect(a-23,y-85,46,50,iron);poly(iron,a-30,y-84,a,y-102,a+30,y-84);
   for(let j=0;j<3;j++)rect(a-24,y-78+16*j,48,2,'#435a65')
  }
  x+=w+6
 }
 rect(0,185,width,345,gradient(185,530,'#95afbd00','#94aebe42','#bdc9c9bf'))
}
function facade(x,w,top,style){
 const theatre=style==='RIALTO'||style==='ORPHEUM',hotel=style==='HOTEL';
 c.save();c.translate(x,0);
 const wall=theatre?'#253440':hotel?brick:'#213640';
 rect(0,top,w,523-top,wall);
 for(let j=0;j<3;j++)rect(-6+j*3,top+j*7,w+12-j*6,5,j===1?iron:black);
 for(let i=12;i<w;i+=68){
  rect(i,top+20,6,315-top,'#101c2780');
  for(let y=top+32;y<290;y+=68){
   rect(i+12,y,36,52,black);
   const lit=rand()<.54;
   rect(i+16,y+4,28,44,lit?gradient(y,y+48,'#9a6b4a',cream):'#354755');
   rect(i+29,y,3,50,black);rect(i+14,y+17,34,4,black);rect(i+9,y+51,43,4,'#52606a');
   if(lit)rect(i+16,y+4,28,rand()*30,'#483335bc')
  }
 }
 rect(0,318,w,205,black);
 // Recessed entrance, divided transoms and shop displays.
 const bays=Math.floor(w/78),bw=(w-28)/bays;
 for(let i=0;i<bays;i++){
  const a=16+i*bw,door=i===Math.floor(bays/2),h=door?121:86;
  rect(a,391,bw-6,h,gradient(391,508,'#b56945','#ffdd98','#b67448'));
  rect(a,411,bw-6,4,black);rect(a+bw*.5-5,391,4,h,black);
  if(!door){
   for(let j=0;j<6;j++)rect(a+3+j*(bw-12)/6,477,(bw-12)/6-2,-9-rand()*18,'#573d34');
   rect(a-2,477,bw-2,6,iron);rect(a,489,bw-6,18,wall)
  }else{
   for(const side of [-1,1])rect(a+bw*.5-4+side*8,458,2,24,'#5a4035')
  }
 }
 if(theatre){
  const m=w/2;
  for(let i=-2;i<=2;i++){
   const h=92-Math.abs(i)*18;
   rect(m+42*i-20,316-h,40,h,black);
   for(let j=-1;j<=1;j++)rect(m+42*i+j*8,322-h,3,h-8,'#ae6141')
  }
  rect(-18,302,w+36,82,black);rect(-14,309,w+28,3,neon);
  rect(-11,355,w+22,20,cream);
  lettering(style.split('').join(' '),m,345,31,neon);
  lettering('M I D N I G H T    •    S H O W',m,370,13,black);
  for(let j=-10;j<w+15;j+=13)for(const y of [302,382])circle(j,y,2.4,cream);
  glow(m,330,160,'255,88,38',.27)
 }else{
  rect(-4,324,w+8,44,iron);
  lettering(hotel?'THE  REGENT':style,w/2,354,22);
  for(let a=0;a<w;a+=22)poly(a%44?'#773d39':'#cab48b',a,368,a+22,368,a+28,397,a-6,397);
  rect(-6,396,w+12,5,black);
  if(hotel){
   rect(-40,103,63,207,black);
   for(const a of [-35,15])rect(a,108,3,197,neon);
   for(let j=0;j<5;j++)lettering('HOTEL'[j],-9,141+37*j,31,neon);
   glow(-9,210,141,'255,75,44',.36)
  }
 }
 // External fire escape.
 const fx=w-132;
 for(let y=top+66;y<315;y+=68){
  rect(fx,y,118,6,black);rect(fx,y-20,118,3,black);
  for(let i=0;i<118;i+=10)rect(fx+i,y-20,2,20,black);
  if(y+68<315){
   line(black,5,fx+12,y,fx+100,y+68);
   line(black,2,fx+12,y-20,fx+100,y+48);
   for(let j=0;j<9;j++)rect(fx+12+j*10,y+7.7*j-20,2,20,black)
  }
 }
 glow(w/2,432,w*.6,gold,.19);c.restore()
}
function avenue(width){
 rect(0,507,width,17,'#1a252f');
 rect(0,520,width,3,'#b3aaa0');
 for(const args of [[-20,484,123,'RIALTO'],[870,420,66,'HOTEL'],[1290,350,165,'RECORDS'],[1760,410,105,'NIGHT  CAFÉ'],[2170,392,134,'BOOKS'],[2700,340,82,'HOTEL'],[3040,510,155,'ORPHEUM']])facade(...args);
 for(let x=0;x<width;x+=712){
  rect(x+42,167,6,357,iron);
  for(let h of [0,15])cable(iron,2,x+45,180+h,x+757,180+h,60);
  rect(x+18,178,54,5,iron)
 }
}
function motorcar(headlights){
 c.save();c.translate(160,130);
 // Rounded four-door saloon. Keep the tyre contact line at y = 9.
 c.save();c.translate(0,9);c.scale(1,.1);
 glow(2,0,129,'3,7,12',.86);
 for(const wheel of axleOffsets)glow(wheel,0,44,'3,7,12',.92);
 c.restore();
 const fill=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))};
 const trim=(d,color,width=1.5)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))};
 const chrome='#9ba7a3',glass=gradient(-104,-71,'#48616c','#b2b7a6');
 c.lineCap='round';
 // Tall bonnet, curved roof and swept boot.
 fill('M-139 -22 L-136 -55 Q-134 -69 -118 -71 L-55 -77 L-30 -104 Q-22 -114 5 -115 C59 -118 66 -108 106 -77 Q112 -72 132 -64 Q145 -59 143 -25 L128 -16 H-124 Z',
      gradient(-116,-14,'#23323e',black,'#11222d',black));
 trim('M-131 -65 Q-127 -71 -55 -76 L-30 -103 Q-21 -114 6 -114 Q52 -117 69 -103','#536873',2);
 fill('M-46 -76 L-25 -101 Q-22 -106 8 -106 L7 -75 Z',glass);
 fill('M15 -106 Q51 -107 62 -99 L73 -77 L15 -75 Z',glass);
 fill('M70 -96 L96 -77 H80 Z',glass);
 line(iron,2,-25,-100,-28,-75);
 trim('M-51 -71 Q23 -69 108 -73',chrome,2);
 trim('M11 -69 V-25 M78 -69 L76 -48 M-49 -69 L-48 -27',black,2);
 for(const h of [-7,57])line(chrome,2,h,-62,h+10,-62);
 for(let j=0;j<4;j++)rect(-111,-65+j*3,38,1,'#83928f');
 // Separate, bulbous wings, running board and chrome bumpers.
 const wing=gradient(-57,-14,'#324553','#101d27',black);
 fill('M-137 -21 Q-140 -55 -109 -56 C-53 -60 -57 -26 -16 -22 L-18 -16 H-131 Z',wing);
 fill('M30 -17 C55 -26 56 -54 92 -54 Q134 -54 142 -26 L135 -17 Z',wing);
 trim('M-125 -51 Q-81 -68 -51 -36 M60 -43 Q89 -65 127 -43','#566977');
 rect(-56,-19,115,6,black);rect(-53,-19,110,2,'#748586');
 for(const h of [-147,119]){
  rect(h,-28,29,6,'#536771');rect(h,-28,29,2,chrome);rect(h+12,-32,4,13,chrome)
 }
 for(const a of axleOffsets){
  circle(a,-17,tyreRadius,black);circle(a,-17,20,'#c9c5ab');circle(a,-17,16,black);
  circle(a,-17,12,gradient(-29,-5,'#d6d2af','#526772','#202e37'));
  circle(a,-17,5,chrome)
 }
 circle(-130,-48,10,chrome);circle(-132,-48,7,headlights?cream:'#46515a');
 // Tint only the painted metal. The separate light sprite supplies the halo.
 c.save();c.globalCompositeOperation='source-atop';
 if(headlights)glow(-132,-48,38,gold,.55);
 c.restore();
 circle(137,-43,5,neon);c.restore()
}
const axleOffsets=[-84,88],tyreRadius=26;
// Spin only the wheel details. The reflection of the sky stays on top of the chrome.
function hubDetails(){
 c.save();c.translate(28,28);
 for(let i=0;i<5;i++){
  circle(0,-9,1.9,iron);
  rect(-.9,-15,1.8,3,'#879396');
  c.rotate(2*Math.PI/5)
 }
 line('#e8daba',2,0,-4,0,-10);
 rect(-1,-21,2,4,iron);
 c.restore()
}
function headlight(){
 // Lamp at (480,36), road contact at y=93. Feather the beam across the asphalt.
 const cone=c.createLinearGradient(0,0,480,0);
 cone.addColorStop(0,'#ffdb8c00');cone.addColorStop(.6,'#ffdb8c30');cone.addColorStop(1,'#fff1bc8c');
 poly(cone,480,31,480,42,310,101,0,101,0,16);
 c.save();c.translate(215,91);c.scale(1,.066);
 glow(0,0,215,'255,199,108',.66);
 c.restore();
 for(let i=0;i<56;i++){
  const x=225+Math.sin(i*37)*132;
  rect(x,85+(i*13)%14,5+(i*17)%38,1,'#ffdfa42b')
 }
 glow(480,36,29,'255,226,158',.85)
}
const busStopX=config.fixtures.busShelter;
function busShelter(){
 c.save();c.translate(busStopX,0);
 // Glazed iron shelter with a barrel roof, enamel sign and slatted seat.
 const trim='#ad9772',steel='#344550';
 rect(-125,408,250,185,'#8ba8b067');
 for(const x of [-121,-45,45,121]){
  rect(x-3,414,6,180,iron);rect(x-2,416,1,173,trim)
 }
 for(const y of [435,549,586])rect(-125,y,250,4,iron);
 for(const x of [-80,0,80]){
  poly('#f4eee51a',x-35,493,x+10,440,x+30,440,x-35,517);
  poly('#f4eee51a',x-35,525,x+30,448,x+30,456,x-35,533)
 }
 for(const side of [-1,1]){
  const x=side*127;
  rect(x-7,408,14,201,black);rect(x-4,416,2,178,steel);
  rect(x-10,584,20,24,iron);rect(x-13,604,26,6,black);
  line(black,5,x,449,x-side*35,413);
  circle(x-side*10,423,5,trim);
  rect(side*81-5,566,10,32,black)
 }
 for(let j=0;j<3;j++){
  rect(-96,531+j*11,192,9,black);rect(-95,531+j*11,190,1,trim)
 }
 rect(-102,565,204,8,black);rect(-100,565,200,2,trim);
 // Printed timetable on the left pane.
 rect(-108,453,45,64,black);rect(-104,457,37,56,'#dbcaa5');
 rect(-101,461,31,6,iron);
 for(let j=0;j<8;j++){
  rect(-100,471+j*5,17,2,steel);rect(-79,471+j*5,8,2,steel)
 }
 c.fillStyle=iron;c.beginPath();c.moveTo(-150,402);
 c.quadraticCurveTo(0,338,150,402);c.fill();
 for(let j=-4;j<=4;j++)line(black,2,j*27,371+1.7*j*j,j*31,401);
 rect(-153,400,306,14,black);rect(-150,402,300,2,trim);
 rect(-79,360,158,41,black);rect(-75,364,150,33,trim);rect(-73,366,146,29,iron);
 lettering('BUS  STOP',0,388,21,cream);
 c.restore()
}
function pavement(width){
 rect(0,592,width,218,gradient(592,733,'#52606a','#1b2935','#070f18'));
 for(let i=0;i<5000;i++)rect(rand()*width,585+rand()*110,rand()*38,1+rand(),'#080e1a6b');
 for(let x=0;x<width;x+=127)line(iron,2,x,592,x-48,703);
 for(const y of [598,627,677])rect(0,y,width,2,iron);
 rect(0,592,width,3,'#929692');
 for(let x=489;x<width;x+=837){
  c.save();c.translate(x,0);c.scale(.82,.94);lamp(0,()=>{
   c.scale(1/.82,1/.94);
  for(let j=0;j<150;j++)rect(-96+rand()*142,578+rand()*99,rand()*51,1+rand(),'#efbd774d')
  });c.restore()
 }
 busShelter();
 for(let x=180;x<width;x+=1320){
  rect(x-10,568,20,42,brick);rect(x-16,570,32,9,brick);circle(x,563,12,'#80372b');
  rect(x-14,562,28,6,'#a34e38');circle(x,579,7,black)
 }
}
function boulevard(width){
 const f='#060c13';
 function branch(x,y,len,angle,depth){
  const end=x+Math.sin(angle)*len,top=y-Math.cos(angle)*len;
  line(f,depth*depth*.86,x,y,end,top);
  if(depth>1){
   branch(end,top,len*.76,angle-.18-rand()*.61,depth-1);
   branch(end,top,len*.77,angle+.13+rand()*.56,depth-1)
  }
 }
 for(let x=68;x<width;x+=1260){
  poly(f,x-43,706,x-20,530,x-8,237,x+19,241,x+21,565,x+51,706);
  branch(x+5,272,156,-.15,6);
  for(const s of [-1,1]){
   branch(x+6,363,144,s*.69,5);
   branch(x+6,212,174,s*1.03,5)
  }
  const a=x+812;
  rect(a,587,12,125,f);rect(a+179,587,12,125,f);
  for(let j=0;j<3;j++)rect(a-8,587+j*18,207,13,f);
  rect(a-14,652,219,12,f);
  for(const p of [a,a+179])line(f,10,p,664,p+21,695)
 }
 rect(0,696,width,114,gradient(696,768,f,'#05090d'))
}
