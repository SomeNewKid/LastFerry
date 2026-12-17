// Shared finite state machine and locomotion for side-view characters.
// A state without a duration waits for an explicit transition.
class WalkingNPC extends Character {
 constructor(name,label,start,lane,{states,pace,stride,acceleration,width,height,feet}){
  super(name,label,start.scene,start.x,lane,start.state,start.facing);
  this.home=this.x;
  this.velocity=this.cycle=0;
  const track=lanes[lane];
  Object.assign(this,{states,pace,stride,acceleration,baseline:track.baseline});
  this.ctx=surface(width,height);
  this.map=texture(this.ctx);
  this.offset=feet-height/2;
  this.reflection=sprite(street,this.map,width,height,.22);
  this.body=characterSprite(this.map,width,height);
  track.add(this.reflection,this.body);
  this.transition(start.state)
 }
 transition(next){
  this.state=next;
  const {duration,stop}=this.states[next];
  this.remaining=duration?duration[0]+Math.random()*(duration[1]-duration[0]):Infinity;
  if(stop)this.velocity=0
 }
 tick(dt){
  this.remaining-=dt;
  if(this.remaining>0)return;
  const choices=this.states[this.state].next.filter(name=>{
   const candidate=this.states[name];
   return !candidate.allowed||candidate.allowed(this)
  });
  this.transition(choices[Math.floor(Math.random()*choices.length)])
 }
 get target(){return this.states[this.state].speed}
 get motion(){return Math.min(1,Math.abs(this.velocity)/this.pace)}
 move(dt,target=this.target){
  const step=dt*this.acceleration;
  this.velocity+=T.MathUtils.clamp(target-this.velocity,-step,step);
  if(this.velocity)this.face=Math.sign(this.velocity);
  this.x+=this.velocity*dt;
  this.cycle=(this.cycle+Math.abs(this.velocity)*dt/this.stride)%1
 }
 show(visible){
  this.body.visible=this.reflection.visible=visible
 }
 draw(camera){
  this.map.needsUpdate=true;
  this.body.position.set(this.x-camera,H-this.baseline+this.offset,0);
  this.body.scale.x=this.face;
  this.reflection.position.set(this.x-camera,H-this.baseline-this.offset*.3,0);
  this.reflection.scale.set(this.face,-.3,1)
 }
}
