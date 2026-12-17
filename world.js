// Stable names are the keys used on the wire. UI labels are never identifiers.
class Entity {
 constructor(name){
  if(typeof name!=='string'||!/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/.test(name))throw Error('Invalid name '+name);
  this.name=name
 }
}
class Scene extends Entity {
 constructor(name,label,seed,art,end='',water=false){
  super(name);
  Object.assign(this,{label,seed,art,end,water})
 }
 toJSON(){return {name:this.name,label:this.label,water:this.water}}
}
class Quayside extends Scene {
 constructor(seed){super('quayside','Quayside',seed,[viaduct,docks,quay,foreground],
  'The last ferry is boarding.',true)}
}
class Street extends Scene {
 constructor(){super('street','Street',config.world.streetSeed,[rooftops,avenue,pavement,boulevard],
  'The last show starts at midnight.')}
}
class Cinema extends Scene {
 constructor(){super('cinema','Cinema',config.world.cinemaSeed,[rooftops,cinemaSquare,cinemaFacade,cinemaForeground])}
}

class Fixture extends Entity {
 constructor(name,kind,scene,x){
  super(name);Object.assign(this,{kind,scene,x})
 }
 toJSON(){const {name,kind,scene,x}=this;return {name,kind,scene,x}}
}
class Door extends Fixture {
 constructor(from,x,to,arrival){
  super(from+'_to_'+to,'door',from,x);
  this.destination=to;this.arrival=arrival
 }
 toJSON(){return {...super.toJSON(),destination:this.destination,arrival:this.arrival}}
}
class BusShelter extends Fixture {
 constructor(){super('bus_shelter','shelter','street',config.fixtures.busShelter)}
}
class TicketBooth extends Fixture {
 constructor(){super('ticket_booth','ticket_booth','cinema',boxOfficeX)}
}
class Poster extends Fixture {
 constructor(i,x){
  super('poster_'+(i+1),'poster','cinema',x);this.title=programme[i].title
 }
 toJSON(){return {...super.toJSON(),title:this.title}}
}
class StreetLamp extends Fixture {
 constructor(scene,i,x){super(scene+'_lamp_'+i,'lamp',scene,x);this.lit=false}
 toJSON(){return {...super.toJSON(),lit:this.lit}}
}

class Character extends Entity {
 constructor(name,label,scene,x,lane,state,facing){
  super(name);
  Object.assign(this,{label,scene,x,lane,state,face:facing});
  this.inventory=new Set()
 }
 toJSON(){
  const {name,label,scene,x,lane,state,face}=this;
  return {name,label,scene,x,lane,state,facing:face,speech:this.speech??"",inventory:Array.from(this.inventory,i=>i.name)}
 }
}
class Player extends Character {
 constructor({scene,x,facing}){
  super('player','Player',scene,x,'front','idle',facing);
  this.speed=0;this.stride=0
 }
 get offset(){return this.x-config.world.left}
 set offset(value){this.x=config.world.left+value}
}

class Item extends Entity {
 constructor(name,word,description,scene,x){
  super(name);Object.assign(this,{word,description,scene,x,owner:null})
 }
 transfer(recipient){
  if(this.owner)this.owner.inventory.delete(this);
  this.owner=recipient;
  this.scene=this.x=null;
  recipient.inventory.add(this)
 }
 drop(){
  const {scene,x,inventory}=this.owner;
  inventory.delete(this);
  this.owner=null;this.scene=scene;this.x=x
 }
 toJSON(){
  const {name,description,scene,x}=this;
  return {name,description,scene,x,owner:this.owner?.name??null}
 }
}

class Environment extends Entity {
 constructor(settings){
  super('environment');
  this.settings=settings;
  this.minutes=settings.minutes;
  this.rain=settings.rain.level;
  this.clouds=settings.clouds.level;
  this.auto={time:settings.autoTime,rain:settings.rain.auto,clouds:settings.clouds.auto};
  this.epoch=0;this.start=this.minutes
 }
 setTime(minutes,auto,elapsed){
  this.start=this.minutes=minutes;this.auto.time=auto;this.epoch=elapsed
 }
 update(elapsed){
  const s=this.settings;
  if(this.auto.time)this.minutes=(this.start+Math.max(0,elapsed-this.epoch)*1440/s.daySeconds)%1440;
  for(const key of ['rain','clouds']){
   if(!this.auto[key])continue;
   const {seconds,level}=s[key],t=elapsed%(seconds*3);
   const fade=start=>{
    const f=Math.max(0,Math.min(1,(t-start)/s.fadeSeconds));
    return f*f*(3-2*f)
   };
   this[key]=level+(s.light-level)*fade(seconds)+(s.heavy-s.light)*fade(2*seconds)
             +(level-s.heavy)*fade(3*seconds-s.fadeSeconds)
  }
 }
 toJSON(){return {name:this.name,minutes:this.minutes,rain:this.rain,clouds:this.clouds,auto:{...this.auto}}}
}

class World {
 constructor(scenes){
  this.scenes=scenes;
  this.fixtures=[];this.characters=[];this.items=[];
  this.byName=new Map();
  for(const s of scenes)this.register(s);
  this.environment=this.register(new Environment(config.environment));
  this.player=this.character(new Player(config.start));
  if(!Number.isFinite(this.player.x)||!scenes.includes(this.get(this.player.scene))||this.player.offset<0||this.player.offset>config.world.length)
   throw Error('Invalid starting scene or player position')
 }
 register(entity){
  if(this.byName.has(entity.name))throw Error('Duplicate name '+entity.name);
  if(entity.scene&&!this.scenes.some(s=>s.name===entity.scene))throw Error('Unknown scene '+entity.scene);
  this.byName.set(entity.name,entity);
  return entity
 }
 get(name){
  if(!this.byName.has(name))throw Error('Unknown world object '+name);
  return this.byName.get(name)
 }
 fixture(f){this.fixtures.push(this.register(f));return f}
 character(c){this.characters.push(this.register(c));return c}
 item(i){this.items.push(this.register(i));return i}
 snapshot(){
  const records=list=>list.map(entity=>entity.toJSON());
  return {version:1,scene:this.player.scene,environment:this.environment.toJSON(),
   scenes:records(this.scenes),fixtures:records(this.fixtures),
   characters:records(this.characters),items:records(this.items)}
 }
}
