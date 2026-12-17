const earshot=310,conversationTimeout=20000;
// Each instance has its own state, timer and walking area.
class Pedestrian extends WalkingNPC {
 constructor(name,label,paint,proactive,shelter=null){
  const start=config.characters[name],home=start.x;
  // Even after both approach by 236, leave more than two hearing ranges between them.
  const radius=300,pace=54,minWalk=4,maxWalk=11;
  const armLength=74;
  const room=(n,dir)=>radius-dir*(n.x-n.home);
  function walk(dir){
   return {duration:[minWalk,maxWalk],speed:dir*pace,next:['standing'],
    allowed:n=>room(n,dir)>=minWalk*pace+8}
  }
  const states={
   standing:{duration:[7,19],speed:0,next:['left','right']},
   left:walk(-1),right:walk(1),
   conversation:{speed:0,stop:true},
   seeking_shelter:{speed:0},sheltering:{speed:0,stop:true}
  };
  super(name,label,start,'middle',{states,pace,stride:74,
   acceleration:320,width:194,height:222,feet:209});
  const npc=this;
  let deadline=0,greeted=false,line='',side=1;
  const needsCover=()=>shelter!==null&&world.environment.rain>0;
  const takingCover=()=>npc.state==='seeking_shelter'||npc.state==='sheltering';
  function speak(player,now,text){
   if(!needsCover()&&npc.state!=='conversation'){
    npc.transition('conversation');
    side=Math.sign(npc.x-player)||-npc.face
   }
   greeted=true;deadline=now+conversationTimeout;line=text
  }
  function hear(player,now){
   if(Math.abs(player-npc.x)>earshot)return false;
   speak(player,now,"I don't know.");
   return true
  }
  function finishConversation(){
   line='';
   // An approach can take her just outside the usual walking area.
   npc.transition(npc.x>home+radius?'left':npc.x<home-radius?'right':'standing')
  }
  function takeCover(dt,player){
   if(!takingCover())npc.transition('seeking_shelter');
   const dx=shelter-npc.x;
   if(npc.state==='seeking_shelter'){
    if(Math.abs(dx)<1){
     npc.x=shelter;
     npc.transition('sheltering')
    }else npc.move(dt,T.MathUtils.clamp(dx*5,-pace,pace))
   }
   if(npc.state==='sheltering'&&line)npc.face=Math.sign(player-npc.x)||npc.face
  }
  function approach(dt,player){
   const gap=player-npc.x;
   if(Math.abs(gap)>8)side=-Math.sign(gap);
   const limit=radius+earshot-armLength;
   const goal=T.MathUtils.clamp(player+side*armLength,home-limit,home+limit);
   const dx=goal-npc.x;
   // Back up when too close, but don't follow the player down the entire street.
   if(Math.abs(gap)>earshot||Math.abs(dx)<1)npc.velocity=0;
   else npc.move(dt,T.MathUtils.clamp(dx*5,-pace,pace));
   npc.face=-side
  }
  function fitWalk(){
   const limit=Math.min(maxWalk,(room(npc,Math.sign(npc.target))-8)/pace);
   npc.remaining=minWalk+(npc.remaining-minWalk)*(limit-minWalk)/(maxWalk-minWalk)
  }
  function wander(dt){
   if(Math.abs(npc.x-home)>radius&&npc.state!=='standing'){
    npc.move(dt,Math.sign(home-npc.x)*pace);
    return
   }
   const wasStanding=npc.state==='standing';
   npc.tick(dt);
   if(wasStanding&&npc.target)fitWalk();
   npc.move(dt);
  }
  function update(dt,time,camera,visible,player,now){
   npc.show(visible);
   if(!visible){
    if(npc.state==='conversation')finishConversation();
    greeted=false;line='';
    return
   }
   const distance=Math.abs(player-npc.x);
   if(takingCover()&&!needsCover()){
    // Resume walking into the roaming area, even if rain stopped en route.
    line='';
    npc.transition(npc.x<home?'right':'left');
    fitWalk()
   }
   if(needsCover()&&(now>=deadline||distance>earshot))line='';
   if(npc.state==='conversation'&&now>=deadline)finishConversation();
   if(npc.state!=='conversation'){
    // A greeting is once per encounter, not once per timeout.
    if(distance>earshot+30)greeted=false;
    if(proactive&&!greeted&&distance<=earshot)speak(player,now,'Hello.')
   }
   const previousCycle=npc.cycle;
   if(needsCover())takeCover(dt,player);
   else if(npc.state==='conversation')approach(dt,player);
   else wander(dt);
   // Each foot lands once per half-cycle, including the wrap from 1 to 0.
   if(npc.motion>.06&&Math.floor(previousCycle*2)!==Math.floor(npc.cycle*2)){
    // Fixed world distance, independent of camera movement and facing direction.
    const audible=1-T.MathUtils.smoothstep(Math.abs(player-npc.x),0,900);
    if(audible>0)audioBus.footstep(npc.motion,audible)
   }
   paint(npc.ctx,npc.cycle,npc.motion,time);
   npc.draw(camera)
  }
  this.hear=hear;
  this.update=update;
  Object.defineProperty(this,'speech',{get:()=>line})
 }
}
class UmbrellaWoman extends Pedestrian {
 constructor(){
  super('umbrella_woman','The woman with the umbrella',
   (ctx,cycle,motion,time)=>paintPedestrian(ctx,cycle,motion,time,this.pose),false);
  this.pose=0
 }
 updateUmbrella(dt,visible,wet){
  this.pose=visible?T.MathUtils.clamp(this.pose+(wet?dt:-dt)/.9,0,1):Number(wet)
 }
 toJSON(){return {...super.toJSON(),umbrella_open:this.pose}}
}
class FemmeFatale extends Pedestrian {
 constructor(shelter){super('femme_fatale','The woman in red',paintFemmeFatale,true,shelter.x)}
}

function pedestrianStride(cycle,motion,bob,heels=false){
 const dark=heels?'#050505':'#080d17';
 for(const side of [-1,1]){
  const t=(cycle+(side<0 ? .5 : 0))%1,swing=Math.max(0,(t-.5)*2);
  const x=side*6*(1-motion)+motion*(t<.5?18.5-74*t:-18.5*Math.cos(swing*Math.PI));
  const y=-6-7*motion*Math.sin(swing*Math.PI);
  const shade=side<0?(heels?'#111':'#292434'):dark;
  line(shade,7,side*3,-59+bob,6+x*.5,-31+bob,x,y);
  if(heels){
   poly(dark,x-4,y-6,x+3,y-4,x+8,y+2,x+14,y+4,x+13,y+6,x+5,y+6,x-2,y-1,x-2,y+6,x-4,y+6);
   rect(x-5,y-9,9,2,dark)
  }else poly(dark,x-4,y-3,x+3,y-3,x+12,y+3,x+12,y+6,x+3,y+6,x-1,y+3,x-2,y+6,x-4,y+6)
 }
}

function paintPedestrian(ctx,cycle,motion,time,pose){
 const prev=c;c=ctx;c.clearRect(0,0,194,222);
 c.save();c.translate(97,209);c.lineJoin=c.lineCap='round';
 const coat='#141523',dark='#080d17',wine='#922f42',rim='#bf5369';
 const phase=cycle*2*Math.PI,bob=motion*1.65*Math.cos(2*phase);
 pedestrianStride(cycle,motion,bob);
 c.translate(0,bob+.65*Math.sin(time*2));
 // High-waisted coat, flared skirt, collar and handbag.
 const sway=Math.cos(phase)*motion;
 poly(coat,-12,-104,-4,-111,8,-111,15,-99,18,-90,12,-79,23+3*sway,-34,
      3,-32,-25+4*sway,-35,-10,-81,-16,-95);
 poly(dark,-11,-77,-25+4*sway,-35,-10,-34,-3,-77);
 rect(-11,-82,24,4,dark);rect(5,-82,6,4,wine);
 const hand=-16-10*sway;
 line(dark,10,-9,-99,-16-4*sway,-77,hand,-61);
 line('#44333a',2,hand-6,-53,hand,-62,hand+6,-53);
 poly(dark,hand-9,-54,hand+9,-54,hand+13,-38,hand-12,-38);
 rect(hand-3,-54,6,3,wine);
 // Hair, profile and small tilted hat.
 rect(-5,-120,11,14,dark);circle(-1,-127,12,dark);circle(-10,-118,8,dark);
 poly(dark,6,-132,14,-122,11,-121,9,-115,1,-115,-4,-128);
 poly(dark,-19,-131,-11,-136,-9,-144,5,-145,10,-137,18,-135);
 line(wine,3,-11,-136,9,-138);
 poly(wine,-11,-113,11,-112,9,-105,-5,-107,-22,-102);
 // Lift the folded umbrella first, then extend the shaft and spread the canopy.
 const raise=T.MathUtils.smoothstep(pose,0,.53);
 const extend=T.MathUtils.smoothstep(pose,.45,.74);
 const open=T.MathUtils.smoothstep(pose,.62,1);
 const gripX=25+(1-raise)*(2+5*sway),gripY=-65-28*raise;
 const angle=(1-raise)*(Math.PI-.16+.1*sway)+raise*(-.14+.018*Math.sin(time*1.8));
 const length=59+49*extend;
 c.save();c.translate(gripX,gripY);c.rotate(angle);
 line('#292230',2.5,0,-length,0,6,-4,10,-8,7);
 // Anchor the pleats to the ferrule, narrowing them into a wrapped bundle.
 c.translate(0,108-length);c.scale(.105+.895*open,1);
 c.fillStyle=wine;c.beginPath();c.moveTo(-68,-62);
 c.bezierCurveTo(-50,-116,46,-117,68,-62);
 for(let x=68;x>-68;x-=34)c.quadraticCurveTo(x-17,-64-11*open,x-34,-62);
 c.fill();
 for(const x of [-34,0,34]){
  c.beginPath();c.moveTo(0,-103);c.quadraticCurveTo(x*.85,-94,x,-62);
  c.strokeStyle='#602338';c.lineWidth=2;c.stroke()
 }
 c.beginPath();c.moveTo(-67,-64);c.quadraticCurveTo(-48,-101,0,-103);
 c.strokeStyle=rim;c.lineWidth=1.5;c.stroke();c.restore();
 if(open<.2){
  c.save();c.translate(gripX,gripY);c.rotate(angle);
  c.globalAlpha=1-open*5;
  line('#602338',1.5,0,5-length,3,42-length);
  rect(-6,27-length,12,3,dark);circle(3,28-length,1,wine);
  c.restore()
 }
 line(dark,9,6,-99,13+2*sway*(1-raise),-80-3*raise,gripX,gripY);
 circle(gripX,gripY,4.5,dark);
 c.restore();c=prev
}

// Bias-cut evening dress and finger waves. All paths share the walking pose.
function paintFemmeFatale(ctx,cycle,motion,time){
 const prev=c;c=ctx;c.clearRect(0,0,194,222);
 c.save();c.translate(97,209);c.lineJoin=c.lineCap='round';
 const ink='#050505',phase=cycle*2*Math.PI,sway=Math.cos(phase)*motion;
 const bob=motion*1.6*Math.cos(2*phase);
 pedestrianStride(cycle,motion,bob,true);
 c.translate(0,bob+.55*Math.sin(time*2.1));
 const fill=(colour,path)=>{c.fillStyle=colour;c.fill(new Path2D(path))};
 // The ends of the hair lift with the breeze and trail behind her stride.
 const wind=2*Math.sin(time*2.2)+motion*(5+2*Math.sin(phase-.7));
 c.save();c.translate(0,-137);c.transform(1,0,-wind/52,1,0,0);
 fill('#701427','M 4 -11 C -17 -19 -12 4 -20 9 S -21 22 -28 26 Q -36 31 -31 39 Q -32 33 -25 33 C -25 44 -40 41 -31 51 C -33 43 -17 52 -13 39 Q -8 44 -11 48 C 3 43 -5 26 2 15 Z');
 fill('#a32534','M -9 -8 C -18 -3 -10 6 -20 13 C -28 20 -19 25 -30 29 C -15 29 -24 20 -13 16 C -19 25 -9 30 -24 39 C -6 37 -15 22 -5 18 L 0 -5 Z');
 c.restore();
 // Profile, bare shoulders and far hand planted on the hip.
 line(ink,7,10,-104,24,-87,11,-76);
 fill(ink,'M -14 -100 Q -14 -110 -6 -112 Q -2 -114 -4 -125 C -17 -144 6 -154 11 -138 L 12 -133 L 16 -127 L 12 -126 L 10 -120 Q 9 -118 5 -119 Q 4 -113 10 -111 L 14 -104 L 11 -95 Z');
 fill('#9f2031','M 12 -136 Q 6 -144 0 -133 C -5 -125 -11 -133 -11 -121 C -20 -132 -13 -149 -3 -148 C 6 -153 14 -144 12 -136');
 fill('#cd4850','M -12 -136 Q -9 -149 5 -145 C -3 -145 -4 -137 -12 -136');
 // Satin gathers at the waist. The hem opens out slightly over the moving knees.
 const hem=3*sway,flare=motion*4;
 fill('#8c162e',`M -12 -105 Q 1 -98 9 -105 Q 12 -108 14 -104 C 23 -95 9 -92 10 -81 C 11 -74 18 -72 15 -57 Q 13 -41 ${16+flare+hem} -32 Q 0 -28 ${-15-flare+hem} -34 C -9 -54 -24 -58 -12 -78 Q -7 -86 -12 -105`);
 fill('#591021',`M -11 -102 Q -7 -83 11 -85 L -9 -79 Q 6 -82 12 -77 C -9 -74 -4 -51 ${-4+hem} -31 L ${-16-flare+hem} -33 C -9 -52 -24 -59 -12 -78 Z`);
 fill('#bc3244','M -6 -101 Q 5 -99 13 -105 Q 19 -100 14 -96 Q 6 -96 -6 -101 M -10 -79 Q 1 -84 10 -84 Q 2 -80 -10 -79 M 12 -75 Q 18 -65 11 -48 Q 14 -65 4 -72 Z');
 c.save();c.translate(-10,-105);c.rotate(.23+.35*sway);
 line(ink,9,0,0,-1,21);line(ink,6,-1,21,4,42);
 c.translate(4,43);c.rotate(-.45);rect(-11,-3,22,12,ink);
 c.restore();c.restore();c=prev
}
