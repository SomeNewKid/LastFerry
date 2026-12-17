// A prop has a fixed world anchor and independently animated parts.
// Artwork is painted once. Only transforms change while the game runs.
class ClockFixture extends Fixture {
 constructor(name,x,y){
  super(name,'clock','quayside',x);this.y=y;
  this.group=new T.Group();
  street.add(this.group)
 }
 part(width,height,draw,offsetY=0){
  const previous=c;
  c=surface(width*2,height*2);
  c.scale(2,2);c.translate(width/2,height/2);
  draw();
  const mesh=sprite(this.group,texture(c),width,height);
  mesh.position.set(0,-offsetY,0);
  c=previous;
  return mesh
 }
 update(location,camera,time){
  this.group.visible=location===this.scene;
  if(!this.group.visible)return;
  this.group.position.set(this.x-camera,H-this.y,0);
  this.animate(time)
 }

}

class QuayClock extends ClockFixture {
 constructor(name,x,y,freestanding){
  super(name,x,y);
  if(freestanding)this.part(240,460,drawClockCase,115);
  const r=freestanding?60:19;
  // Both hand textures are centred on the spindle and point up at rest.
  const hand=(length,width)=>this.part(r*2,r*2,()=>{
   poly(black,-width/2,0,-width/2,-length*.78,0,-length,width/2,-length*.78,width/2,0);
  });
  this.hour=hand(.55*r,freestanding?6:2.5);
  this.minute=hand(.82*r,freestanding?3.6:1.8);
  this.part(14,14,()=>{
   circle(0,0,freestanding?5:2,black);
   if(freestanding)circle(0,0,2.4,'#c59856')
  })
 }
 animate(hour){
  const minute=(hour%1)*60;
  this.hour.rotation.z=-Math.PI*2*hour/12;
  this.minute.rotation.z=-Math.PI*2*minute/60
 }
}

function drawClockCase(){
 c.translate(0,-115);
 const brass='#b59966',steel='#273b46';
 // Cast-iron plinth, fluted column and stepped shoulders.
 rect(-14,65,28,220,black);
 for(const x of [-9,0,9])rect(x-1,83,2,174,steel);
 for(const [y,w,h] of [[75,54,7],[82,42,7],[89,36,6],[252,38,8],[260,46,34],[294,58,9],[303,74,9]]){
  rect(-w/2,y,w,h,black);rect(-w/2,y,w,1.5,brass)
 }
 poly(brass,-5,277,0,270,5,277,0,284);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  for(let j=0;j<3;j++){
   const w=98-j*7;
   rect(58,-16+12*j,w-58,10,black);
   rect(65,-14+12*j,w-68,2,brass)
  }
  c.restore()
 }
 rect(-5,-94,10,25,black);circle(0,-96,7,brass);
 glow(0,0,118,gold,.24);
 for(const [radius,color] of [[78,black],[73,brass],[70,steel],[64,black],
  [60,gradient(-60,60,'#e6b565','#fff1c4','#efc478')]])circle(0,0,radius,color);
 for(let i=0;i<60;i++){
  const angle=i*Math.PI/30;
  c.save();c.rotate(angle);
  rect(i%5?-.55:-1.45,-57,i%5?1.1:2.9,i%5?3:6,black);
  c.restore();
  if(i%5===0){
   c.font='bold 15px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillStyle=black;
   c.fillText(String(i/5||12),42*Math.sin(angle),-42*Math.cos(angle)+.5)
  }
 }
}

class StandingClock extends QuayClock {
 constructor(){
  const scale=.8;
  super('clock',config.fixtures.clock,617-312*scale,true);
  this.group.scale.setScalar(scale)
 }
}
class OfficeClock extends QuayClock {
 constructor(x,i){super('office_clock_'+(i+1),x+153,340,false)}
}
