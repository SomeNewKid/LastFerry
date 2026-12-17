# The Astoria

Open [Last Ferry on this computer](http://127.0.0.1:48742/). The server listens only on the local loopback address. To start it again after a reboot, run `node server.cjs` in the repository root. Press Ctrl+C in that terminal to stop it.

Walk right along the quay past the freestanding clock. Use ↑ at the Street door before the ticket office, then continue right to Cinema. The illuminated ↑ signs identify working passages. In Cinema, the Street door on the left takes you back. The Astoria lobby doors are decorative. The attendant stays in the booth and replies "I don't understand" when you speak within 310 units. The conversation expires after 20 seconds of inactivity.

## Change the programme

The server reads nine pairs from the movies directory. For example, edit [movie-1.txt](movies/movie-1.txt) as UTF-8 plain text and replace [movie-1.png](movies/movie-1.png) with a 176 × 264 portrait. The frame displays it at 132 × 198 game units. Use a short title on one line. The game uppercases the title and fits it beneath the image. Refresh the browser to see changes. Numbers 1–5 are left of the entrance, 6–9 are right of the ticket booth.

Opening index.html directly uses a snapshot of the artwork and titles in offline.js. Run `node pack.cjs` to refresh that snapshot after editing. Neither script requires installing packages.

## Layout

The working doors are configured in config.js. cinema.js draws the facade, closed lobby doors, ticket booth, attendant and poster frames. The remaining street from world x = 4040 to the right end of the walk at x = 4850 has space for a new connection.

## Music

“Night on the Docks - Piano” by [Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100135), [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). The optional MP3 is not included.
