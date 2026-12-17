# Last Ferry

Last Ferry is a playable film noir street scene and a completed experiment in using the vision capabilities of **GPT 6.3 Astra** to build a graphically rich application with Three.js. Walk from the quayside through a rainy street to the Astoria cinema, accompanied by a dog with a mind of its own.

![Last Ferry gameplay](gameplay.jpg)

## What the experiment showed

The most useful part of the experiment was the feedback loop between screenshots and code. A screenshot of the passing saloon car revealed a rectangular patch of light ahead of its headlamp. Another showed how the dog's collar slipped out of place when he lowered his head to sniff the pavement. Those small visual clues made it possible to refine the drawing and animation code over successive versions.

The result, version 14, combines a simple side-scrolling world with a surprising amount of movement. Rain sends one pedestrian to the bus shelter while another opens her umbrella. Street lamps come on at dusk. The clock on the quay keeps game time, and the dog falls asleep if you stand still for 30 seconds.

## Play

Open **[index.html](index.html)** from a local copy of this repository in a WebGL-capable browser. No build, package installation or network connection is required.

Alternatively, with Node.js installed, run `node server.cjs` from the repository root and visit [localhost on port 48742](http://127.0.0.1:48742/).

| Control | Action |
| --- | --- |
| Left and right arrows | Walk along the scene |
| Up arrow | Enter a marked doorway when nearby |
| Type and press Enter | Speak to a nearby character or issue a command |
| Clock button | Adjust time, rain, clouds and sound volume |

**Try a short walk.** Head right past the standing clock and enter the Street doorway. Continue right to Cinema. Look beneath the first poster and type `get ticket`. Check your pockets with `i` or `inventory`, then try `drop ticket` or `give ticket` near a character.

## How it works

- **Depth** comes from layers of artwork drawn in JavaScript with Canvas and composited by Three.js. Distant buildings scroll slowly while foreground silhouettes pass in front of the player.
- **Atmosphere** comes from shaders for mist, rain, light and film grain. Small accents of colour distinguish the characters from the greyscale scenery.
- **Behaviour** comes from finite state machines. Characters react to proximity, weather and inactivity. The three visual lanes share a single horizontal movement axis.
- **Sound** comes from Web Audio synthesis for rain, footsteps and the passing car. The optional background music is omitted.

The [world model notes](WORLD.md) describe the configuration and JSON snapshot. The [cinema notes](Cinema.md) explain how the nine poster images and titles are loaded. Run `node world.test.cjs` to check the world model.

## Licence

See the [project licence](LICENSE). The bundled Three.js 0.160.1 build is distributed under its [MIT licence](vendor/three/LICENSE).
