// Timed behaviours and their permitted successors. Distance and inactivity
// can override them, with sleep taking priority.
const dogStates={
 sitting:{duration:[1.8,5],next:['sniffing','left','right'],speed:0},
 sniffing:{duration:[2.1,4],next:['left','right','sitting'],speed:0},
 left:{duration:[1.6,4],next:['sniffing','sitting','right'],speed:-87},
 right:{duration:[1.6,4],next:['sniffing','sitting','left'],speed:87},
 following:{speed:217},
 settling:{speed:130},
 sleeping:{speed:0,stop:true}
};
const sleepAfter=30000;
class Dog extends WalkingNPC {
 constructor(owner){
  const start=config.characters.dog;
  super('dog','The dog',{...start,scene:owner.scene,x:owner.x+start.offset},'front',
   {states:dogStates,pace:87,stride:54,acceleration:740,width:144,height:96,feet:84});
  this.remaining=start.firstSeconds;
  this.lastPlayer=owner.x;this.stillSince=null;
  this.sit=Number(this.state==='sitting');this.sniff=Number(this.state==='sniffing');
  this.sleep=Number(this.state==='sleeping')
 }
 decide(dt,now,player){
  // Wall time is independent of the capped physics timestep.
  if(this.stillSince===null||player!==this.lastPlayer){
   this.stillSince=now;this.lastPlayer=player;
   if(this.state==='sleeping'||this.state==='settling')this.transition('sitting')
  }
  const {state,x}=this;
  const idle=now-this.stillSince,gap=Math.abs(player-x);
  if(idle>=sleepAfter){
   if(state!=='sleeping')this.transition('sleeping')
  }else if(idle>=sleepAfter-5000){
   if(state!=='settling'){
    this.restX=this.lastPlayer+(x<this.lastPlayer?-164:104);
    this.transition('settling')
   }
  }else if(state==='following'){
   if(gap<180)this.transition('sniffing')
  }else if(gap>410){
   this.transition('following')
  }else{
   this.tick(dt)
  }
 }
 update(dt,time,player,camera,now){
  this.decide(dt,now,player);
  const {state,x}=this;
  const gap=player-x;
  let target=this.target;
  if(state==='following')target*=Math.sign(gap);
  if(state==='settling'){
   const dx=this.restX-x;
   target=Math.abs(dx)<1?0:Math.sign(dx)*Math.min(target,Math.abs(dx)*5);
   if(!target)this.face=Math.sign(gap)||this.face
  }
  const blend=(value,on,rate)=>T.MathUtils.clamp(value+(on?1:-1)*rate*dt,0,1);
  this.sit=blend(this.sit,state==='sitting'||(state==='settling'&&!target),3.7);
  this.sniff=blend(this.sniff,state==='sniffing',2.7);
  this.sleep=blend(this.sleep,state==='sleeping',1.8);
  if(this.sit>.2||this.sniff>.45||this.sleep>.15)target=0;
  this.move(dt,target);
  const ease=v=>v*v*(3-2*v);
  paintDog(this.ctx,this.cycle,ease(this.sit),this.motion,time,ease(this.sniff),ease(this.sleep));
  this.draw(camera)
 }
 relocate(dx){
  this.x+=dx;this.lastPlayer+=dx;
  if(this.restX!==undefined)this.restX+=dx
 }
}

function paintDog(ctx,cycle,sit,motion,time,sniff,sleep){
 const old=c;c=ctx;
 c.clearRect(0,0,144,96);c.save();c.translate(72,84);
 c.lineJoin=c.lineCap='round';
 const fur='#0b1118',far='#1a2330',tau=Math.PI*2;
 const bounce=motion*1.3*Math.cos(2*tau*cycle);
 const mix=(a,b,t)=>a+(b-a)*t;
 const breath=Math.sin(time*2.3);
 const hipX=-21+sit*7,hipY=mix(-32+sit*20+bounce,-12,sleep);
 const chestX=16-sit*7,chestY=mix(-34-3*sit-bounce*.6+sniff*8,-14+breath,sleep);
 function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
 }
 // The planted paw moves backwards at walking speed, then lifts and swings ahead.
 function leg(front,side){
  const color=side?far:fur;
  const t=(cycle+side*.5+(front ? .23 : 0))%1;
  const swing=Math.max(0,(t-.55)/.45);
  const stride=t<.55?14.85-54*t:-14.85*Math.cos(Math.PI*swing);
  const x=front?chestX:hipX,y=front?chestY:hipY;
  const foot=mix(x+(side?-4:3)+stride*motion+(front?4+sit*2:12*sit-3),front?39-4*side:-9,sleep);
  const height=-3-8*Math.sin(Math.PI*swing)*motion;
  const kneeX=x+(foot-x)*.42+(front?-3:6),kneeY=(y+height)*.5-3;
  line(color,front?7:10,x,y,kneeX,kneeY);
  line(color,4.6,kneeX,kneeY,front?foot-1:foot-5,height-5,foot,height);
  oval(foot+2,height,5,2.9,color)
 }
 leg(false,1);leg(true,1);
 // A gently moving tapered tail drops to the pavement when seated.
 const wag=Math.sin(time*5.4)*4*(1-sleep);
 c.save();c.translate(hipX-4,hipY);
 c.rotate(mix(.18+wag*.028-sit*.65+sniff*.23,-.58,sleep));
 c.fillStyle=fur;c.beginPath();c.moveTo(0,-5);
 c.bezierCurveTo(-21,-3,-22,-11,-36,-14+wag);
 c.bezierCurveTo(-29,-9+wag,-22,6,0,3);c.fill();c.restore();
 line(fur,20,hipX,hipY,chestX,chestY);
 oval(hipX,hipY+1,12,11,fur);oval(chestX,chestY,12,14,fur);
 leg(false,0);leg(true,0);
 // Sniff the ground, or rest the chin on the paws while sleeping.
 const headX=mix(chestX+12-6*sit+sniff*(5+1.5*Math.sin(time*4)),33,sleep);
 const headY=mix(mix(chestY-17-3*sit+Math.sin(time*2)*.8,-16+Math.sin(time*9),sniff),-12+.35*breath,sleep);
 // A round-ended neck overlaps both the chest and skull, even as the head dips.
 line(fur,17,chestX,chestY,headX,headY);
 c.save();c.translate(headX,headY);c.rotate(mix(.08*motion-.11*sit+.04*Math.sin(time*2.2)+sniff*.58,.13,sleep));
 poly(fur,-9,-3,-11,-17,-2,-9,4,-16,6,-6,11,-2,21,0,18,6,7,8,0,10,-9,6);
 oval(1,0,10,10,fur);circle(20,1,2.5,fur);
 c.restore();
 // Anchor the band across the neck. Head rotation only affects the muzzle and ears.
 const dx=headX-chestX,dy=headY-chestY;
 const angle=Math.atan2(dy,dx);
 c.save();c.translate(chestX+.52*dx,chestY+.52*dy);
 c.rotate(angle);
 line('#ae7440',2.7,0,-7.5,1,0,0,7.5);
 c.translate(0,7.5);c.rotate(-angle);
 circle(0,2,2,'#dfb36b');
 c.restore();c.restore();c=old
}
