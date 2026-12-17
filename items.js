class CinemaTicket extends Item {
 constructor(anchor){
  super('cinema_ticket','ticket','a movie ticket',anchor.scene,anchor.x);
  const paper=surface(112,64);
  paper.translate(56,32);
  paper.rotate(-.16);
  paper.fillStyle='#0009';
  paper.fillRect(-46,-12,94,36);
  paper.fillStyle='#fff4d3';
  paper.fillRect(-47,-18,94,36);
  paper.strokeStyle=paper.fillStyle='#221d1a';
  paper.lineWidth=2;
  paper.strokeRect(-42,-13,84,26);
  for(let y=-17;y<18;y+=7)paper.fillRect(24,y,2,4);
  paper.font='bold 14px Georgia';
  paper.textAlign='center';
  paper.fillText('ADMIT',-9,5);
  paper.fillText('1',34,5);
  for(const x of [-47,47]){
   paper.beginPath();paper.arc(x,0,6,0,2*Math.PI);paper.fill()
  }
  this.mesh=sprite(street,texture(paper),56,32);
  this.halfWidth=24
 }
}

class ItemSystem {
 constructor(world){
  this.world=world;
  const start=config.items.cinema_ticket;
  const ticket=world.item(new CinemaTicket(world.get(start.fixture)));
  if(start.owner)ticket.transfer(world.get(start.owner))
 }
 visible(item){
  const x=item.x-scrollX;
  return item.scene===this.world.player.scene&&x>-item.halfWidth&&x<W+item.halfWidth
 }
 update(){
  for(const item of this.world.items){
   item.mesh.visible=this.visible(item);
   if(item.mesh.visible)item.mesh.position.set(item.x-scrollX,H-ground-12,0)
  }
 }
 command(text){
  const {player,items,characters}=this.world;
  const {inventory}=player;
  const [verb,name,extra]=text.trim().toLowerCase().split(/\s+/);
  if(!name&&(verb==='inventory'||verb==='i')){
   if(!inventory.size)return "You're not carrying anything.";
   const carried=Array.from(inventory,item=>item.description);
   return "You're carrying "+new Intl.ListFormat('en').format(carried)+'.'
  }
  if(extra||!['get','drop','give'].includes(verb))return null;
  const item=items.find(i=>i.word===name);
  if(!item)return null;
  const playerX=player.x;
  if(verb==='get'){
   if(!this.visible(item))return "You don't see that here.";
   if(Math.abs(playerX-item.x)>config.interactions.pickup)return "You're too far away.";
   item.transfer(player);
   return 'You picked up the '+item.word+'.'
  }
  if(!inventory.has(item))return "You don't have the "+item.word+".";
  if(verb==='give'){
   // Registration order puts local people ahead of the companion dog.
   const recipient=characters.find(n=>n!==player&&n.scene===player.scene&&Math.abs(n.x-playerX)<=config.interactions.give);
   if(!recipient)return 'No one is close enough to take the '+item.word+'.';
   item.transfer(recipient);
   return recipient.label+' accepts the '+item.word+'.'
  }
  item.drop();
  return 'Okay.'
 }
}
