// Both ends of the same covered pedestrian passage. Local floor at y=317.
function paintPassage(ctx,destination,quayside,angle=0){
 ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
 const previous=c;c=ctx;c.save();c.translate(118,0);
 const frame=quayside?'#203741':'#392d34',trim='#ba9867';
 const light=quayside?'#ffcf81':'#b9e2e2';
 // Stepped entrance and illuminated wayfinding arrow.
 rect(-90,82,180,235,black);
 rect(-96,77,192,7,trim);
 rect(-102,68,204,10,black);
 for(let i=0;i<3;i++)rect(-87+13*i,58-9*i,174-26*i,10,frame);
 circle(0,43,27,black);circle(0,43,23,trim);circle(0,43,21,iron);
 line(amber,4,0,56,0,30);line(amber,4,-11,41,0,30,11,41);
 for(const side of [-1,1]){
  for(let j=0;j<3;j++)rect(side*52-18,47+j*7,36,2,trim);
  const x=side*76;
  rect(x-11,91,22,213,frame);rect(x-5,95,2,205,trim);rect(x+4,95,2,205,trim);
  rect(x-16,296,32,20,iron);rect(x-16,296,32,2,trim)
 }
 rect(-67,90,134,39,trim);rect(-65,92,130,35,iron);
 lettering(destination.toUpperCase().split('').join(' '),0,116,17);
 // The orthographic width of the leaf shrinks as it turns on the left hinge.
 const opening=Math.sin(angle),edge=-59+118*Math.cos(angle);
 if(angle){
  rect(-59,136,118,174,gradient(136,310,'#695444',light,'#fff7d3'));
  poly(gradient(310,367,light,'#ffdb9400'),edge,310,59,310,100,367,edge-25,367)
 }
 c.save();c.translate(-59,136);c.scale(Math.cos(angle),1);
 rect(0,0,118,174,quayside?'#36535b':'#633f39');
 rect(5,5,108,164,black);rect(7,7,104,160,frame);
 // Frosted glass and brass muntins.
 rect(13,13,92,67,trim);
 rect(15,15,88,63,gradient(15,78,light,quayside?'#b67644':'#52808c'));
 for(const x of [43,72])rect(x,15,3,63,frame);
 rect(15,43,88,4,frame);
 for(const x of [14,61]){
  rect(x,94,43,65,black);rect(x+2,96,39,61,trim);
  rect(x+3,97,37,59,frame)
 }
 rect(95,82,11,24,black);circle(100,91,5,trim);circle(99,90,3,amber);
 for(const y of [23,136])rect(0,y,4,15,trim);
 c.restore();
 if(angle){
  rect(edge,136,4*opening,174,black);
  glow(56,237,96,quayside?gold:'144,223,240',.55*opening)
 }
 rect(-63,310,126,7,iron);
 for(let j=0;j<3;j++)rect(-62,310+j*3,124,1,trim);
 glow(0,181,67,quayside?gold:'144,223,240',.16);
 for(let i=0;i<54;i++){
  c.globalAlpha=.33*(1-i/54);
  rect(Math.sin(4*i)*40-15,318+i,18+(i*7)%32,1,light)
 }
 c.restore();c=previous
}
