// The cinema frontage shares the player's 1:1 walking plane.
const cinemaScale=config.fixtures.cinemaScale,wingPitch=280*cinemaScale;
const cinemaCentre=config.world.left+travel/2;
const marqueeX=config.fixtures.marquee;
const leftWingX=marqueeX-281-5*wingPitch-64*cinemaScale;
const firstPosterX=leftWingX+172*cinemaScale;
const boxOfficeX=marqueeX+188;
const boothY=y=>608+(y-608)*cinemaScale;
function cinemaSquare(width){
 rect(0,509,width,15,iron);
 for(const args of [[20,420,125,'HOTEL'],[440,313,185,'BOOKS'],[2180,360,148,'FLORIST'],[2540,410,92,'HOTEL'],[3030,480,164,'NIGHT  CAFÉ']])facade(...args);
}
function bulbs(x,y,count,spacing){
 for(let j=0;j<count;j++)circle(x+j*spacing,y,2.6,'#ffdda0')
}
function poster(mid,movie){
 c.save();c.translate(mid,0);
 const brass='#b78852';
 rect(-111,151,222,368,'#101820');
 rect(-105,157,210,356,brass);rect(-102,160,204,350,black);
 rect(-94,171,188,320,'#ffe1ac');
 c.drawImage(movie.image,-88,177,176,264);
 c.font='bold 19px Georgia';c.textAlign='center';c.fillStyle='#281e22';
 c.fillText(movie.title.toUpperCase(),0,472,174);
 for(const s of [-1,1])for(let j=0;j<3;j++)rect(s*99-1,232+j*57,2,42,brass);
 poly(brass,-6,501,0,495,6,501,0,507);
 rect(-113,518,226,6,brass);rect(-118,524,236,6,black);
 for(let j=0;j<3;j++)rect(-81+9*j,543+j*7,162-18*j,2,'#60483a');
 c.restore()
}
function divider(x){
 rect(x-18,137,36,465,black);rect(x-12,137,24,465,'#273744');
 for(const s of [-9,9])rect(x+s,146,1.5,444,'#ba925b');
 rect(x-12,266,24,93,black);
 for(const s of [-6,0,6])rect(x+s-1.5,275,3,74,cream);
 glow(x,312,69,gold,.33)
}
function cinemaEntrance(){
 // A recessed, closed lobby, deliberately outside the interactive doorway list.
 for(let x=2430;x<2770;x+=85){
  rect(x,369,83,239,black);rect(x+6,375,71,227,'#784732');
  rect(x+10,379,63,150,gradient(379,529,'#774333','#ffc979','#aa6035'));
  for(let y of [412,484])rect(x+10,y,63,4,'#492c25');
  rect(x+39,379,4,150,'#492c25');
  rect(x+11,538,61,59,black);rect(x+14,541,55,53,'#4a2926');
  rect(x+15,508,53,5,cream)
 }
 for(let i=0;i<3;i++)rect(2428-i*6,597+i*6,344+i*12,6,i%2?black:'#856049');
 const m=2690;
 for(let j=-4;j<=4;j++){
  const y=22+Math.abs(j)*20;
  rect(m+j*42-20,y,40,265-y,black);
  for(let d of [-11,0,11])rect(m+j*42+d,y+6,3,226-y,'#b5513e')
 }
 for(let j=0;j<3;j++)rect(m-244-16*j,152+j*17,488+32*j,12,'#c18e53');
 rect(m-281,194,562,153,black);rect(m-273,203,546,4,neon);
 lettering('A S T O R I A',m,264,61,'#ff9c6c');
 glow(m,240,276,'255,78,39',.24);
 rect(m-268,280,536,43,cream);
 lettering('N O W   S H O W I N G',m,310,23,black);
 for(let y of [194,337])bulbs(m-273,y,40,14);
 rect(2420,349,362,18,'#4e292a');
 bulbs(2434,358,24,14);glow(2606,410,213,gold,.27)
}
function ticketOffice(){
 c.save();c.translate(boxOfficeX,boothY(0));c.scale(cinemaScale,cinemaScale);
 rect(-100,361,200,246,black);
 rect(-94,368,188,234,'#61302f');
 rect(-86,400,172,124,gradient(400,524,'#ae6440',cream,'#e5a561'));
 for(const x of [-62,57])rect(x,400,5,124,black);
 rect(-107,355,214,43,'#18232b');
 lettering('T I C K E T S',0,385,23);
 for(let y of [356,397])bulbs(-99,y,16,13);
 rect(-105,521,210,10,black);rect(-105,521,210,2,cream);
 for(let j=-4;j<=4;j++)rect(j*20-5,538,10,54,'#311c25');
 rect(-104,595,208,13,black);
 glow(0,453,128,gold,.28);c.restore()
}
function posterWing(x,first,count){
 const width=count*280+64;
 c.save();c.translate(x,boothY(0));c.scale(cinemaScale,cinemaScale);
 rect(0,69,width,538,'#1c3137');
 for(let y of [74,116,127,577,595])rect(0,y,width,6,black);
 rect(-6,61,width+12,16,black);rect(-6,68,width+12,3,'#cf9957');
 for(let i=12;i<width;i+=20)rect(i,80,6,33,'#101b26');
 bulbs(11,119,Math.floor(width/14),14);
 for(let i=0;i<=count;i++)divider(32+i*280);
 for(let i=0;i<count;i++)poster(172+i*280,programme[first+i]);
 c.restore()
}
function cinemaFacade(width){
 rect(0,601,width,210,gradient(601,733,'#46505a','#192430','#070e19'));
 for(let x=0;x<width;x+=126)line(iron,2,x,601,x-37,709);
 for(const y of [611,653,690])rect(0,y,width,2,iron);
 for(const x of [206,470,4490,5180])lamp(x);
 const left=leftWingX,right=2*cinemaCentre-left;
 posterWing(left,0,5);posterWing(marqueeX+281,5,4);
 c.save();c.translate(marqueeX-2690,0);
 rect(2409,194,562,413,'#14202a');
 for(let x=2800;x<2970;x+=14)rect(x,347,3,260,'#543734');
 cinemaEntrance();c.restore();
 ticketOffice();
 for(let i=0;i<5600;i++){
  const x=rand()*width,d=rand();
  c.globalAlpha=(1-d)*rand()*.38;
  const lit=x>left&&x<right&&(Math.abs(x-marqueeX)<281||Math.cos((x-left-172*cinemaScale)*2*Math.PI/wingPitch)>.42);
  rect(x,610+rand()*4+d*94,4+rand()*42,1+rand(),lit?cream:black)
 }
 c.globalAlpha=1
}
function cinemaForeground(width){
 const f='#050a10';
 for(let x=38;x<width;x+=902){
  for(let j=0;j<4;j++){
   const a=x+j*151;
   rect(a-5,628,10,78,f);circle(a,628,8,f);
   if(j<3)cable(f,6,a,638,a+151,638,30)
  }
 }
 rect(0,698,width,112,gradient(698,784,f,'#05090d'))
}
class TicketAttendant extends Character {
 constructor(booth){
  super('ticket_attendant','The ticket attendant',booth.scene,booth.x,'rear',config.characters.ticket_attendant.state,config.characters.ticket_attendant.facing);
  // A seated attendant looks up from the counter and turns towards passing patrons.
  const ctx=surface(114,120),map=texture(ctx),mesh=characterSprite(map,114,120);
  mesh.scale.setScalar(cinemaScale);
  // The seated attendant's height is fixed by the counter in the rear lane.
  lanes[this.lane].add(mesh);
  mesh.position.y=H-boothY(461);
  let deadline=0;
  function hear(player,now){
   if(Math.abs(player-booth.x)>earshot)return false;
   deadline=now+conversationTimeout;
   return true
  }
  this.update=(time,camera,visible,now)=>{
   if(!visible||now>=deadline)deadline=0;
   mesh.visible=visible;if(!visible)return;
   mesh.position.x=this.x-camera;
   this.face=player.x<this.x?-1:1;
   const previous=c;c=ctx;c.clearRect(0,0,114,120);c.save();
   c.translate(57,120);c.scale(this.face,1);
   const nod=1.2*Math.sin(time*.55)+3*Math.max(0,Math.sin(time*.28));
   // Keep the neck tucked behind the collar throughout the nod.
   c.save();c.translate(0,nod);
   const ink='#050505',accent='#008783';
   rect(-7,-59,14,23,ink);circle(0,-67,15,ink);
   poly(ink,8,-74,14,-70,24,-61,15,-60,13,-52,2,-51,-14,-64);
   rect(-16,-85,31,10,accent);rect(-16,-77,37,4,accent);
   c.restore();
   poly(ink,-37,0,-32,-30,-8,-43,7,-43,31,-30,36,0);
   poly(accent,-5,-40,5,-40,3,-34,5,-18,0,-13,-5,-18,-3,-34);
   c.restore();c=previous;map.needsUpdate=true
  }
  this.hear=hear;
  Object.defineProperty(this,'speech',{get:()=>deadline?"I don't understand":''})
 }
}
