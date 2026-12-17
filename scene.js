const T=THREE,canvas=document.querySelector('canvas');
const renderer=new T.WebGLRenderer({canvas,antialias:false});
renderer.setSize(W,H,false);renderer.outputColorSpace=T.LinearSRGBColorSpace;
const cam=new T.OrthographicCamera(0,W,H,0,.1,100);
cam.position.z=10;
const city=new T.Scene(),street=new T.Scene(),finish=new T.Scene();
const screen=new T.PlaneGeometry(W,H),layers=[];
const panel=document.querySelector('#layers'),inspect=document.querySelector('#inspect');
const infoButton=document.querySelector('#info'),credits=document.querySelector('#credits');
let openPanel=null;
function closePanel(){
 if(!openPanel)return;
 openPanel.content.hidden=true;
 openPanel.button.setAttribute('aria-expanded','false');
 openPanel=null
}
for(const [button,content] of [[inspect,panel],[infoButton,credits]]){
 button.onclick=()=>{
  const wasOpen=!content.hidden;
  closePanel();
  if(wasOpen)return;
  content.hidden=false;
  button.setAttribute('aria-expanded','true');
  openPanel={button,content}
 }
}
document.addEventListener('pointerdown',e=>{
 if(openPanel&&!openPanel.content.contains(e.target)&&!openPanel.button.contains(e.target))closePanel()
},true);
let order=0;
function plane(scene,geometry,material,x=W/2,y=H/2){
 const mesh=new T.Mesh(geometry,material);
 mesh.position.set(x,H-y,0);mesh.renderOrder=order++;scene.add(mesh);return mesh
}
function surface(w,h){
 const img=document.createElement('canvas');
 img.width=w;img.height=h;return img.getContext('2d')
}
function texture(ctx){
 const map=new T.CanvasTexture(ctx.canvas);
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;return map
}
function sprite(scene,map,w,h,opacity=1,character=false){
 const material=new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,opacity});
 // Desaturate scenery before alpha blending so foreground objects still occlude the cast.
 if(scene!==city&&!character)material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace(
   '#include <map_fragment>',
   '#include <map_fragment>\n diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.30,.59,.11)));')
 };
 return plane(scene,new T.PlaneGeometry(w,h),material)
}
function characterSprite(map,w,h){return sprite(street,map,w,h,1,true)}
// A strip travels by its factor times the camera displacement.
// Keep individual textures small enough for devices with a 4096 pixel limit.
function strip(scene,speed,draw){
 const width=Math.ceil(W+travel*speed)+2;
 c=surface(width,H);draw(width);
 const source=c.canvas,parts=[];
 for(let left=0;left<width;left+=3072){
  const w=Math.min(3072,width-left);
  const ctx=surface(w,H);ctx.drawImage(source,-left,0);
  const mesh=sprite(scene,texture(ctx),w,H);
  parts.push(mesh);layers.push({mesh,origin:left+w/2,speed})
 }
 const show=on=>parts.forEach(m=>m.visible=on);
 return show
}
strip(city,.025,sky);
function fadingSky(draw){
 const start=layers.length;
 strip(city,.025,draw);
 const parts=layers.slice(start);
 return opacity=>{for(const {mesh} of parts){
  mesh.visible=opacity>0;
  mesh.material.opacity=opacity
 }}
}
const daySky=fadingSky(w=>sky(w,true));
const showSun=fadingSky(sunlight),showMoon=fadingSky(moonlight);
const wisps=fadingSky(skyWisps);
const clock={value:0},distance={value:0},steam={value:1};
const noise=`
 float hash(vec2 v){
  vec3 q=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float n(vec2 p){
  vec2 u=fract(p),i=floor(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 float mist(vec2 p){
  return .57*n(p)+.26*n(p*2.12)+.12*n(p*4.4)+.05*n(p*9.1);
 }
`;
const daylight={value:0},lights=[];
const cloudCover={value:0},rainfall={value:0},shelterScreenX={value:-500};
const clouds=createCloudLayer();
// Draw drifting cloud banks behind the skyline, in front of both celestial discs.
function createCloudLayer(){
 return plane(city,screen,new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:false,
  uniforms:{time:clock,scroll:distance,cloudCover,daylight},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:noise+`
   varying vec2 v;
   uniform float time,scroll,cloudCover,daylight;
   void main(){
    vec2 p=vec2(v.x*1440.+scroll*.04-time*11.,(1.-v.y)*810.)/vec2(330.,112.);
    float banks=mist(p+vec2(0.,.35*mist(p*1.6)));
    float detail=mist(p*3.2+vec2(time*.04,3.));
    float mass=banks+.32*(detail-.5);
    float coverage=smoothstep(.62,.92,mass+cloudCover*.74);
    float opacity=mix(coverage,1.,smoothstep(.65,1.,cloudCover));
    float tone=mix(.17,.96,daylight)-cloudCover*mix(.09,.40,daylight)
               +(.48-mass)*.42+(detail-.5)*.14;
    gl_FragColor=vec4(vec3(tone),opacity*smoothstep(0.,.24,cloudCover)*smoothstep(.32,.61,v.y));
   }`
 }))
}
strip(city,.09,w=>skyline(w,true));
strip(city,.18,w=>skyline(w,false));
// The elevated train travels on the same plane as the bridge.
c=surface(399,24);
for(let i=0;i<4;i++){
 const x=i*100;
 rect(x,4,98,19,'#263c48');rect(x+4,2,90,2,'#324955');
 for(let j=0;j<9;j++)rect(x+4+j*10,8,7,7,(j+2*i)%5===0?'#5f7179':'#efcc8e');
}
circle(396,18,2,amber);
const train=sprite(city,texture(c),399,24);
train.position.y=H-378;
// Each location owns its scenery. The player, controls, camera and clock are shared.
const locations=[new Quayside(seed),new Street(),new Cinema()];
const world=new World(locations);
const {player,environment}=world;
const streetLocation=world.get('street');
let active=world.get(player.scene);
const shelter=world.fixture(new BusShelter());
world.fixture(new TicketBooth());
for(let i=0;i<programme.length;i++){
 const x=i<5?firstPosterX+i*wingPitch:marqueeX+281+172*cinemaScale+(i-5)*wingPitch;
 world.fixture(new Poster(i,x))
}
const water={value:1},slots=[];
function locationLayer(scene,speed,index){
 const show=locations.map(loc=>{
  seed=loc.seed;
  const setVisible=strip(scene,speed,loc.art[index]);
  let lampIndex=0;
  for(const {centre,light} of lampLights.splice(0)){
   const mesh=sprite(scene,texture(light),light.canvas.width,light.canvas.height);
   mesh.position.y=H-light.canvas.height/2;
   layers.push({mesh,origin:centre,speed});
   lights.push({mesh,loc,lamp:world.fixture(new StreetLamp(loc.name,++lampIndex,centre))})
  }
  loc.seed=seed;
  return setVisible
 });
 slots.push(()=>show.forEach((set,i)=>set(locations[i]===active)))
}
locationLayer(city,.34,0);
locationLayer(city,.51,1);
const views=[0,1].map(()=>new T.WebGLRenderTarget(W,H,{depthBuffer:false}));
function effect(scene,input,code){
 const mat=new T.ShaderMaterial({
  uniforms:{image:{value:input.texture},time:clock,scroll:distance,steam,water,daylight,cloudCover,rainfall,shelterScreenX},
  depthTest:false,depthWrite:false,transparent:true,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform sampler2D image;uniform float time,scroll,steam,water,daylight,cloudCover,rainfall;'+noise+code
 });
 return plane(scene,screen,mat)
}
effect(street,views[0],`
 void main(){
  vec2 p=vec2(v.x,1.-v.y)*vec2(1440.,810.);
  float x=p.x+scroll*.48;
  float y=p.y;
  vec3 col=texture2D(image,v).rgb;
  if(water>.5 && y>516.){
   float depth=y-516.;
   float rip=n(vec2(x*.039,time*1.05+depth*.44))+n(vec2(x*.012+time*.28,depth*.85-time*.67))-.97;
   vec2 ref=vec2(p.x+13.*rip,810.-516.+depth*(1.2+rip*.72)+9.*rip);
   col=mix(texture2D(image,ref/vec2(1440.,810.)).rgb,vec3(.13,.24,.3),.44);
   col+=vec3(.38,.47,.49)*rip*.44;
   col+=vec3(.84,.72,.45)*smoothstep(.39,.86,rip)*exp(-abs(p.x-930.+scroll*.025)/175.);
  }else if(water<.5 && y>524.){
   float d=y-524.;
   float grit=n(vec2(x*.04,y*1.3))-.5;
   vec2 q=vec2(p.x+grit*10.,286.+d*1.7+grit*32.);
   vec3 reflection=texture2D(image,q/vec2(1440.,810.)).rgb;
   col=mix(vec3(.075,.12,.16),reflection,.34+grit*.39)+grit*.04;
   if(abs(y-566.)<1.2 && mod(p.x+scroll*.51,165.)<92.)col+=vec3(.28,.22,.13);
  }
  vec2 q=vec2((x-time*21.)*.0042,y*.015);
  float cloud=mist(q+vec2(.48*sin(q.y+time*.31),.65*n(q+time*.12)));
  float low=exp(-pow(abs(y-502.+38.*cloud)/77.,2.));
  float high=exp(-pow(abs(y-310.)/105.,2.));
  float rise=400.-y;
  if(rise>0. && rise<175.){
   float dx=mod(p.x+scroll*.51-1169.+985.,1970.)-985.;
   float center=dx+rise*.92+sin(time*1.3+rise*.06)*rise*.085;
   float shape=center/(14.+rise*.31);
   float plume=mist(vec2(dx*.042+time*.65,rise*.033-time*.72));
   col=mix(col,vec3(.18,.26,.32),steam*exp(-shape*shape)*plume*(1.-rise/175.));
  }
  col=mix(col,vec3(.85,.87,.83),(low*(.12+.75*cloud)+high*.38*cloud));
  // Shift ambient midtones before adding the walking plane and its lights.
  col+=mix(-.76,.68,daylight)*col*(1.-clamp(col,0.,1.));
  col*=1.-cloudCover*mix(.09,.26,daylight);
  col=vec3(dot(col,vec3(.30,.59,.11)));
  gl_FragColor=vec4(col,1.);
 }`);
// One reusable car behind the pavement. Build the artwork just once.
function makeTraffic(){
 const paint=(w,h,draw)=>{
  const previous=c;c=surface(w,h);draw();
  const map=texture(c);c=previous;return map
 };
 const lamp=sprite(street,paint(512,112,headlight),512,112);
 lamp.material.blending=T.AdditiveBlending;
 const unlit=paint(320,160,()=>motorcar(false)),lit=paint(320,160,()=>motorcar(true));
 const body=sprite(street,unlit,320,160);
 const hub=paint(56,56,hubDetails);
 const wheels=axleOffsets.map(()=>sprite(street,hub,56,56));
 const parts=[lamp,body,...wheels];
 let wait,worldX,rolled;
 function reset(delay=config.traffic.firstSeconds){
  wait=delay;rolled=0;
  audioBus.carDistance(Infinity);
  for(const part of parts)part.visible=false
 }
 function update(dt,hour){
  if(active!==streetLocation)return;
  if(wait>0){
   wait-=dt;
   if(wait>0)return;
   worldX=scrollX+W+615
  }
  // Travel in world space so camera movement never spins the tyres.
  const step=330*dt;
  worldX-=step;rolled+=step;
  const x=worldX-scrollX;
  if(x< -160){reset(8+Math.random()*6);return}
  audioBus.carDistance(worldX-player.x);
  for(const part of parts)part.visible=true;
  const headlights=hour>=19||hour<5;
  lamp.visible=headlights;
  body.material.map=headlights?lit:unlit;
  lamp.position.set(x-356,H-546,0);
  body.position.set(x,H-524,0);
  wheels.forEach((wheel,i)=>{
   wheel.position.set(x+axleOffsets[i],H-557,0);
   wheel.rotation.z=rolled/tyreRadius
  })
 }
 return {reset,update}
}
const traffic=makeTraffic();
locationLayer(street,1,2);
const props=[new StandingClock(),...quayOffices.map((x,i)=>new OfficeClock(x,i))];
for(const prop of props)world.fixture(prop);
// The passage is part of the walkable plane, independent of layer visibility.
const doorways=config.fixtures.doors.flatMap(([a,x,b,y])=>[
 new Door(a,x,b,y),new Door(b,y,a,x)
]).map(door=>{
 world.fixture(door);
 const loc=world.get(door.scene),destination=world.get(door.destination);
 const {x}=door;
 const ctx=surface(236,376);
 paintPassage(ctx,destination.label,loc.water);
 const mesh=sprite(street,texture(ctx),236,376);
 mesh.position.y=H-481;
 layers.push({mesh,origin:x,speed:1});
 const marker=document.createElement('i');marker.className='gate';
 marker.style.left=100*(x-config.world.left)/travel+'%';
 marker.title=destination.label;document.querySelector('#track').prepend(marker);
 return Object.assign(door,{mesh,ctx,marker})
});
// Lanes affect drawing only. Movement, hearing and interactions use world X.
function characterLane(baseline){
 const meshes=[];
 return {baseline,add(...parts){meshes.push(...parts)},
  drawOrder(){for(const mesh of meshes)mesh.renderOrder=order++}}
}
const lanes=Object.fromEntries(Object.entries(config.lanes).map(([name,y])=>[name,characterLane(y)]));
const cashier=world.character(new TicketAttendant(world.get(config.characters.ticket_attendant.fixture)));
const umbrellaWoman=world.character(new UmbrellaWoman());
const pedestrians=[umbrellaWoman,world.character(new FemmeFatale(shelter))];
const stepBack=42,stepSeconds=.44;
const speakers=[cashier,...pedestrians];
const dog=world.character(new Dog(player));
const actor=surface(190,192),ink=texture(actor);
const shadow=sprite(street,ink,190,192,.24);
const man=characterSprite(ink,190,192);
lanes.front.add(shadow,man);
for(const lane of [lanes.rear,lanes.middle,lanes.front])lane.drawOrder();
const items=new ItemSystem(world);
window.lastFerry=Object.freeze({snapshot:()=>world.snapshot()});
locationLayer(street,1.32,3);
function makeControl(name,max,step){
 const row=document.createElement('div');
 row.className='weather';
 const auto=document.createElement('input'),slider=document.createElement('input');
 const label=document.createElement('label');
 auto.type='checkbox';
 auto.setAttribute('aria-label','Automatic '+name.toLowerCase());
 slider.type='range';slider.min=0;slider.max=max;slider.step=step;
 slider.setAttribute('aria-label',name);
 label.append(auto,'Auto');
 row.append(name,label,slider);panel.append(row);
 return {slider,auto}
}
// The sliders edit the model. Rendering and audio read the same unscaled values.
function bindControl(label,key,max,step){
 const {auto,slider}=makeControl(label,max,step);
 const field=key==='time'?'minutes':key;
 auto.checked=environment.auto[key];
 slider.value=environment[field];
 function change(){
  if(key==='time')environment.setTime(+slider.value,auto.checked,(performance.now()-sunrise)/1000);
  else{
   environment.auto[key]=auto.checked;
   environment[field]=+slider.value
  }
 }
 slider.oninput=()=>{auto.checked=false;change()};
 auto.onchange=change;
 return slider
}
const dial=bindControl('Clock','time',1439,1);
const rainDial=bindControl('Rain','rain',10,.1);
const cloudDial=bindControl('Clouds','clouds',10,.1);
function updateEnvironment(elapsed){
 environment.update(elapsed/1000);
 const {minutes,rain,clouds:cover}=environment;
 const whole=Math.floor(minutes);
 if(+dial.value!==whole)dial.value=whole;
 const format=n=>String(n).padStart(2,'0');
 const text=format(Math.floor(whole/60))+':'+format(whole%60);
 if(inspect.textContent!==text){
  inspect.textContent=text;
  dial.setAttribute('aria-valuetext',text)
 }
 if(+rainDial.value!==Math.round(rain*10)/10)rainDial.value=rain.toFixed(1);
 if(+cloudDial.value!==Math.round(cover*10)/10)cloudDial.value=cover.toFixed(1);
 rainfall.value=rain/7;
 cloudCover.value=cover*.07;
 audioBus.setRain(rain/10);
 clouds.visible=cover>0;
 wisps(cloudCover.value);
 updateLighting(minutes/60)
}
panel.append(document.querySelector('#musicRow'),document.querySelector('#soundsRow'));
document.querySelector('#musicVolume').value=config.audio.music;
document.querySelector('#soundsVolume').value=config.audio.sounds;
const audioBus=createEnvironmentAudio(document.querySelector('#soundsVolume'));

// One player for the entire session, independent of scene and game time.
function startMusic(){
 const track=document.querySelector('#music');
 const volume=document.querySelector('#musicVolume');
 track.src=config.audio.track;
 track.loop=true;
 function setVolume(){track.volume=Number(volume.value)/100}
 volume.oninput=setVolume;
 setVolume();
 function play(){
  track.play().catch(error=>{
   if(error.name!=='NotAllowedError')console.warn('Music playback failed',error)
  })
 }
 // Retry blocked autoplay on a user gesture.
 const gestures=['keydown','click','pointerdown'];
 for(const event of gestures)window.addEventListener(event,play);
 track.addEventListener('playing',()=>{
  for(const event of gestures)window.removeEventListener(event,play)
 },{once:true});
 play()
}
if(config.audio.track)startMusic();
else{
 document.querySelector('#musicRow').style.display='none';
 infoButton.style.display='none'
}
effect(finish,views[1],`
 uniform float shelterScreenX;
 float rain(vec2 p,float velocity,float scale){
  p.x+=.16*p.y;
  p*=scale;
  p.y-=time*velocity;
  vec2 cell=vec2(35.,94.);
  vec2 id=floor(p/cell);
  vec2 q=fract(p/cell);
  float k=hash(id);
  float dx=abs(q.x-.06-.88*k);
  float dy=abs(q.y-.25-.5*hash(id+3.));
  float density=smoothstep(0.,.17,rainfall-hash(id+7.)*.87);
  return (1.-smoothstep(0.,.035,dx))*(1.-smoothstep(0.,.12+.14*rainfall,dy))*k*density;
 }
 void main(){
  vec2 p=vec2(v.x,1.-v.y)*vec2(1440.,810.);
  vec3 col=texture2D(image,v).rgb;
  float shower=0.;
  if(rainfall>0.){
   shower=.20*rain(p+vec2(scroll*.8,0.),815.,1.5)+.32*rain(p+vec2(scroll*1.13,0.),920.,.76);
   shower+=.24*rainfall*rain(p+vec2(scroll*.54,17.),1080.,2.15);
   // Above 7 the original drop grid is full. Add two independent sheets of rain.
   if(rainfall>1.){
    float downpour=clamp((rainfall-1.)*7./3.,0.,1.);
    shower+=downpour*(.34*rain(p+vec2(scroll*.96,43.),1040.,1.21)
                     +.27*rain(p+vec2(scroll*.68,73.),1250.,2.52));
   }
  }
  // Keep a few foreground drops in front of the shelter.
  float roof=(1.-smoothstep(119.,149.,abs(p.x-shelterScreenX)))
             *smoothstep(401.,414.,p.y)*(1.-smoothstep(598.,620.,p.y));
  shower*=1.-.88*roof;
  // Only the cast retains chroma. Keep the rain and film grain neutral.
  vec3 tint=col-vec3(dot(col,vec3(.30,.59,.11)));
  col+=shower*vec3(.72,.81,.88)*smoothstep(.08,.25,v.y);
  float edge=dot(v-.5,v-.5);
  col*=1.-.94*edge;
  // Grade the complete frame, including reflections, weather and replacement posters.
  float grey=clamp(dot(col,vec3(.30,.59,.11)),0.,1.);
  grey=mix(grey,smoothstep(0.,1.,grey),.34);
  grey+=(hash(p+floor(time*18.))-.5)*.036;
  gl_FragColor=vec4(vec3(grey)+tint*(1.-.94*edge),1.);
 }`);
const enter=document.querySelector('#enter'),notice=document.querySelector('#notice'),dot=document.querySelector('#dot');
const keys=new Set();
let press=0,scrollX=cameraTarget(player.offset);
function selectLocation(loc){
 active=loc;
 player.scene=dog.scene=loc.name;
 traffic.reset();
 water.value=Number(loc.water);
 slots.forEach(refresh=>refresh());
 for(const door of doorways){
  door.mesh.visible=door.scene===loc.name;door.marker.hidden=!door.mesh.visible
 }
 canvas.setAttribute('aria-label',loc.label+'. Walk with the left and right arrows. Press up at the doorway.')
}
function currentDoor(){return doorways.find(door=>door.scene===active.name&&Math.abs(player.x-door.x)<=52)}
function atDoor(){return Boolean(currentDoor())}
let openingTime=null;
function setDoorAngle(angle){
 const door=currentDoor();
 paintPassage(door.ctx,world.get(door.destination).label,active.water,angle);
 door.mesh.material.map.needsUpdate=true
}
function enterPassage(){
 if(atDoor()&&openingTime===null)openingTime=0
}
function advanceDoor(dt){
 openingTime+=dt;
 if(openingTime>=.52){
  setDoorAngle(0);
  openingTime=null;
  const door=currentDoor();
  const shift=door.arrival-door.x;
  player.x+=shift;scrollX=T.MathUtils.clamp(scrollX+shift,0,travel);
  dog.relocate(shift);
  selectLocation(world.get(door.destination))
 }else if(openingTime-dt<.34){
  const t=Math.min(1,openingTime/.34);
  setDoorAngle(.72*t*t*(3-2*t))
 }
}
enter.onclick=enterPassage;
selectLocation(active);
const input=document.querySelector('#message');
const speech=document.querySelector('#speech');
let submitted='',showUntil=0;
function focusMessage(){input.focus({preventScroll:true})}
if(matchMedia('(pointer:fine)').matches)focusMessage();
document.querySelector('#messageForm').onsubmit=e=>{
 e.preventDefault();
 if(input.value.length){
  const reply=items.command(input.value);
  submitted=reply??input.value;
  const now=performance.now();
  showUntil=now+5000;
  if(reply===null&&submitted.trim()){
   speakers.some(person=>person.scene===active.name&&person.hear(player.x,now))
  }
  input.value=''
 }
 focusMessage()
};
const control={ArrowLeft:-1,ArrowRight:1};
onkeydown=e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==='Escape'&&openPanel){openPanel.button.focus();closePanel();return}
 if((e.target===inspect||e.target===infoButton||credits.contains(e.target))&&
    (e.key==='Enter'||e.key===' '))return;
 if(!panel.hidden&&panel.contains(e.target)&&(e.key.startsWith('Arrow')||e.key===' '))return;
 const shortcut=e.metaKey||e.ctrlKey||e.altKey;
 // Let the browser insert the character, including the first key after a click.
 if(e.key.length===1&&(!shortcut||e.getModifierState('AltGraph'))){
  if(document.activeElement!==input)focusMessage();
  return
 }
 if(shortcut)return;
 if(e.key==='Enter'&&input.value&&document.activeElement!==input){
  e.preventDefault();input.form.requestSubmit();return
 }
 if(e.code==='ArrowUp'){
  e.preventDefault();
  if(!e.repeat)enterPassage();
  return
 }
 if(!control[e.code])return;
 e.preventDefault();
 if(!e.repeat)keys.add(e.code)
};
onkeyup=e=>keys.delete(e.code);
onblur=()=>{keys.clear();press=0};
for(const b of document.querySelectorAll('[data-dir]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press=Number(b.dataset.dir)};
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>press=0
}
// Derive time from elapsed milliseconds, independent of frame rate.
const sunrise=performance.now();
function updateLighting(hour){
 const sun=-Math.cos(hour*Math.PI/12);
 daylight.value=T.MathUtils.smoothstep(sun,-.55,.72);
 daySky(daylight.value);
 // Crossfade the discs over 30 game minutes (2.5 seconds), keeping the sky gradual.
 const disc=T.MathUtils.smoothstep(Math.min(hour,24-hour),5.75,6.25);
 showSun(disc);showMoon(1-disc);
 const strength=hour>=6&&hour<18?0:T.MathUtils.smoothstep(-sun,0,.14);
 for(const {mesh,loc,lamp} of lights){
  lamp.lit=strength>0;
  mesh.visible=loc===active&&strength>0;
  mesh.material.opacity=strength
 }
}
let rebound=null,atRightEnd=false;
function movePlayer(dir,dt){
 // Turning away from the boundary takes priority over the automatic step.
 if(rebound&&dir===-rebound.outward)rebound=null;
 if(rebound){
  const {edge,outward}=rebound;
  rebound.elapsed+=dt;
  const t=Math.min(1,rebound.elapsed/stepSeconds);
  const next=edge-outward*stepBack*(1-Math.cos(Math.PI*t))/2;
  // Play the gait backwards without turning the coat and face around.
  player.stride-=Math.abs(next-player.offset)*Math.PI/56;
  player.offset=next;
  player.speed=-outward*stepBack*Math.PI*Math.sin(Math.PI*t)/(2*stepSeconds);
  if(t===1){rebound=null;player.speed=0}
  return
 }
 player.speed+=(dir*176-player.speed)*(1-Math.exp(-dt*13));
 if(Math.abs(player.speed)<.2){player.speed=0;return}
 player.face=Math.sign(player.speed);
 const edge=player.face<0?0:travel;
 const remaining=Math.abs(edge-player.offset);
 // Ease into contact, retaining enough speed to reach the edge even on a tap.
 player.speed=player.face*Math.min(Math.abs(player.speed),30+remaining*9);
 const step=Math.min(remaining,Math.abs(player.speed)*dt);
 player.offset+=player.face*step;
 player.stride+=step*Math.PI/56;
 if(step===remaining){
  player.offset=edge;player.speed=0;
  // Consume this press. Only a fresh keydown or pointerdown can start it again.
  keys.delete(player.face<0?'ArrowLeft':'ArrowRight');
  if(press===player.face)press=0;
  rebound={edge,outward:player.face,elapsed:0};
  atRightEnd=edge===travel
 }else if(player.offset<travel-stepBack)atRightEnd=false
}
function cameraTarget(x){
 // Hold during the rebound, then increase the tracking rate from zero to 1:1.
 // The camera stops slightly inside the boundary so it never has to catch up.
 const d=Math.min(x,travel-x),ramp=56;
 if(d>=stepBack+ramp)return x;
 const offset=Math.max(0,d-stepBack);
 const inset=stepBack+ramp/2+offset*offset/(2*ramp);
 return x<travel/2?inset:travel-inset
}
function followPlayer(dt){
 const target=cameraTarget(player.offset);
 scrollX+=(target-scrollX)*(1-Math.exp(-dt*4.8))
}
let last=sunrise,lastFootfall=-Infinity;
function frame(now){
 const dt=Math.min((now-last)/1000,.065);last=now;clock.value+=dt;
 const entering=openingTime!==null;
 if(entering)advanceDoor(dt);
 const dir=press||Math.sign([...keys].reduce((sum,k)=>sum+control[k],0));
 const previousStride=player.stride;
 if(entering)player.speed=0;
 else movePlayer(dir,dt);
 // The two shoes in paintWalker alternate landings at multiples of pi.
 // A boundary step plays the animation in reverse, crossing from the other side.
 const phaseIndex=player.stride<previousStride?Math.ceil:Math.floor;
 if(phaseIndex(previousStride/Math.PI)!==phaseIndex(player.stride/Math.PI)){
  const motion=Math.min(1,Math.abs(player.stride-previousStride)*56/(Math.PI*176*dt));
  // An immediate reversal can cross the same landing twice while the foot is planted.
  if(motion>.06&&clock.value-lastFootfall>.16){
   audioBus.footstep(motion);
   lastFootfall=clock.value
  }
 }
 player.state=entering?'entering':rebound?'stepping_back':player.speed?'walking':'idle';
 followPlayer(dt);
 distance.value=scrollX;
 const elapsed=Math.max(0,now-sunrise);
 updateEnvironment(elapsed);
 const hour=environment.minutes/60;
 shelterScreenX.value=active===streetLocation?shelter.x-scrollX:-500;
 umbrellaWoman.updateUmbrella(dt,active.name===umbrellaWoman.scene,environment.rain>0);
 traffic.update(dt,hour);
 items.update();
 for(const prop of props)prop.update(active.name,scrollX,hour);
 cashier.update(clock.value,scrollX,active.name===cashier.scene,now);
 for(const layer of layers)layer.mesh.position.x=layer.origin-scrollX*layer.speed;
 train.position.x=(clock.value*175)%3450+config.traffic.trainX-scrollX*.34;
 train.visible=active.water;
 steam.value=Number(active.water);
 for(const person of pedestrians)person.update(dt,clock.value,scrollX,person.scene===active.name,player.x,now);
 const speaker=speakers.find(person=>person.scene===active.name&&person.speech);
 speech.hidden=!speaker;
 if(speaker){
  // Fit the reply between the shelter sign and her head.
  speech.style.bottom=speaker.state==='sheltering'?'45%':'';
  speech.style.left=100*(speaker.x-scrollX)/W+'%';
  if(speech.textContent!==speaker.speech)speech.textContent=speaker.speech
 }
 dog.update(dt,clock.value,player.x,scrollX,now);
 c=actor;paintWalker(player.stride,entering?0:Math.abs(player.speed)/176,clock.value);ink.needsUpdate=true;
 man.position.set(player.x-scrollX,H-lanes.front.baseline+81,0);man.scale.x=player.face;
 shadow.position.set(man.position.x,H-lanes.front.baseline-27,0);shadow.scale.set(player.face,-.34,1);
 dot.style.left=100*player.offset/travel+'%';
 const near=atDoor()&&!entering;
 enter.disabled=!near;
 const message=now<showUntil?submitted:near?'↑  Enter '+world.get(currentDoor().destination).label:atRightEnd?active.end:'';
 if(notice.firstElementChild.textContent!==message)notice.firstElementChild.textContent=message;
 notice.style.opacity=message?1:0;
 renderer.setRenderTarget(views[0]);renderer.render(city,cam);
 renderer.setRenderTarget(views[1]);renderer.render(street,cam);
 renderer.setRenderTarget(null);renderer.render(finish,cam);
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
