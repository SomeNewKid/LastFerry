// Profile figure, drawn around a moving hip. Two-link legs keep the shoes on the quay.
function paintWalker(stride,motion,time){
 const f='#090d12',far='#18212a';
 c.clearRect(0,0,190,192);c.save();c.translate(95,177);
 c.lineCap='round';c.lineJoin='round';
 const lift=motion*4*Math.cos(stride*2),hip=-65+lift;
 function leg(sign,color){
  const a=stride+(sign<0?Math.PI:0);
  const x=sign*10*(1-motion)+motion*Math.cos(a)*28;
  const y=-6-12*motion*Math.max(0,-Math.sin(a));
  const d=Math.hypot(x,y-hip),k=Math.sqrt(Math.max(0,31*31-d*d/4));
  const knee=x*.5+k*(y-hip)/d,bend=(hip+y)*.5-k*x/d;
  line(color,14,0,hip,knee,bend);
  poly(color,knee-7,bend-4,knee+7,bend,x+5,y+2,x-6,y+2);
  poly(color,x-6,y-4,x+4,y-4,x+15,y+2,x+16,y+6,x-6,y+6)
 }
 leg(-1,far);leg(1,f);
 c.translate(0,lift-5);
 const swing=motion*Math.cos(stride),lean=motion*5;
 line(far,12,4,-99,13+10*swing,-80,14+20*swing,-61);
 // Coat, wind-blown hem and raised collar.
 poly(f,-14,-107,11+lean,-111,19+lean,-95,12,-72,20,-40,-13,-33,-31-8*motion,-40,-15,-71,-19,-96);
 poly(f,-15,-102,-22,-118,9,-113,21,-106,14,-96);
 c.save();c.translate(lean+2,-1+Math.sin(time*2)*.6);
 poly(f,-9,-123,-10,-134,11,-136,13,-127,17,-120,13,-119,11,-111,3,-111,2,-102,-9,-104);
 // Pivot at the crown of the head so the tilt doesn't shift the brim sideways.
 c.translate(1,-131);c.rotate(.045);
 poly(f,-20,0,-12,-3,-9,-14,-2,-16,10,-14,12,-3,20,0,19,2,-19,2);
 line('#393436',2,-11,-3,11,-3);c.restore();
 const scarf='#a65032',flap=Math.sin(time*5)*3;
 poly(scarf,-11,-112,-37,-106+flap,-59,-110-flap,-52,-105-flap,-62,-102-flap,-33,-100+flap,-6,-107);
 poly('#cd7545',-12,-112,12+lean,-113,14+lean,-108,-10,-106);
 const hx=-6-15*swing,hy=-61+3*Math.abs(swing);
 line('#383238',2,-10,-101,-17-7*swing,-82,hx-6,hy);
 line(f,12,-5,-99,-11-7*swing,-82,hx,hy);
 line(f,3,hx-6,hy+8,hx-5,hy+2,hx+5,hy+2,hx+6,hy+8);
 rect(hx-19,hy+7,38,26,f);rect(hx-18,hy+8,36,1,'#534333');
 rect(hx-2,hy+14,4,3,scarf);c.restore()
}
