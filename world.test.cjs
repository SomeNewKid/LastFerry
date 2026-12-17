// Exercise the same model scripts as the browser, without constructing any graphics.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = ['config.js','world.js','items.js']
  .map(file => fs.readFileSync(path.join(__dirname,file),'utf8')).join('\n');

vm.runInNewContext(source + `
const start = config.start;
const scene = new Scene(start.scene,'Test',0,[]);
const world = new World([scene]);
const {player} = world;
assert.equal(player.x,start.x);
assert.throws(()=>world.fixture(new Fixture('player','clock',scene.name,0)),/Duplicate/);
assert.throws(()=>new Entity('Bad Name'),/Invalid/);
assert.throws(()=>world.register(new Fixture('lamp','lamp','missing',1)),/Unknown scene/);

const npc = world.character(new Character('visitor','Visitor',scene.name,player.x,'middle','standing',1));
const ticket = world.item(new Item('cinema_ticket','ticket','a movie ticket',scene.name,player.x));
const commands = Object.create(ItemSystem.prototype);
commands.world = world;
const scrollX=player.offset, W=1440;
ticket.halfWidth=24;
ticket.x += config.interactions.pickup+1;
assert.equal(commands.command('get ticket'),"You're too far away.");
ticket.x=player.x;
commands.command('get ticket');
assert(player.inventory.has(ticket));
const before=world.snapshot();
commands.command('give ticket');
assert(npc.inventory.has(ticket) && !player.inventory.has(ticket));
assert.equal(ticket.toJSON().owner,npc.name);
assert.equal(before.items[0].owner,'player');
ticket.drop();
assert.equal(ticket.x,npc.x);
assert.equal(ticket.scene,npc.scene);
assert.equal(npc.inventory.size,0);
// Use known phase lengths even if the player has customised the game settings.
const environment = new Environment({...config.environment,daySeconds:120,fadeSeconds:1.5,
  rain:{level:0,auto:true,seconds:30},clouds:{level:0,auto:true,seconds:20}});
environment.setTime(1439,true,0);
environment.update(120/1440);
assert.equal(environment.minutes,0);
environment.setTime(920,false,1);
environment.update(45);
assert.equal(environment.minutes,920);
assert.equal(environment.rain,config.environment.light);
assert.equal(environment.clouds,config.environment.heavy);
assert.deepEqual(JSON.parse(JSON.stringify(world.snapshot())),world.snapshot());
`, {assert});
console.log('World model checks passed.');
