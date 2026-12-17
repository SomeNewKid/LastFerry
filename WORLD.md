# Last Ferry v14

Run `node server.cjs` in this folder and open [Last Ferry](http://127.0.0.1:48742/). Opening index.html directly uses the [offline poster catalogue](Cinema.md). Run `node world.test.cjs` to check the data model with Node alone.

## Starting a session

Edit [config.js](config.js) and reload. For example, set `start` to `{scene:'cinema',x:2200,facing:-1}`, set `environment.minutes` to 920 and `autoTime` to false for a fixed 15:20. A facing of -1 looks left and 1 looks right. The default walk runs from x = 650 to 4850. Coordinates are absolute within a scene. Lanes only control drawing.

Rain and clouds each have a level from 0 to 10. Switch their respective auto flag off to hold the level. With auto on, level is the first phase of the cycle. Audio levels are percentages. To start carrying the ticket, set `items.cinema_ticket.owner` to `'player'`. A null owner places it at the named fixture.

## Data shared with a future backend

After loading, run `JSON.stringify(window.lastFerry.snapshot(), null, 2)` in the browser console. Each call returns fresh data. The version number identifies the record format independently of the game release. The snapshot describes observable state. It excludes animation timers, random generator state, meshes and audio, so it cannot resume a game frame perfectly.

| Field | JSON representation |
| --- | --- |
| version | Integer 1 |
| scene | Active scene name |
| environment | Object with name, minutes since midnight (fractional), rain, clouds and auto flags for time, rain and clouds |
| scenes | Array of records with name, label and water (boolean) |
| fixtures | Array with name, kind, scene and x. Doors add destination and arrival, lamps add lit, posters add title |
| characters | Array with name, label, scene, x, lane, state, facing, speech (empty when silent) and inventory (array of item names). The umbrella woman adds umbrella_open from 0 to 1 |
| items | Array with name, description, scene, x and owner. Carried items have a character name as owner and null scene and x. Ground items have null owner |

Names and references are strings. Use names as keys across languages and labels for display. Positions, times and levels are numbers. The registry rejects duplicate names across categories. The dog and player share the active scene. A character's inventory and the item's owner are updated together by transfer and drop.

## Extending the world

[world.js](world.js) defines the base classes, scene types, common fixtures, player, environment and registry. [scene.js](scene.js) assembles the world and connects it to Three.js. Door pairs in config use [source name, source x, destination name, destination x]. Each pair creates two named fixtures.

Clocks live in props.js. WalkingNPC in npc.js supplies shared movement and state transitions for dog.js and pedestrian.js. The seated attendant lives in cinema.js. items.js contains CinemaTicket and the command handler. Register new interactive entities through the World methods and extend toJSON for any additional public fields. Painted scenery has no independent game state.
