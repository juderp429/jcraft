# jcraft

A small 3D block-building game that runs in the browser.

**Play it: https://juderp429.github.io/jcraft/** (needs a keyboard and mouse)

| Control | Action |
| --- | --- |
| Mouse | Look around |
| W A S D | Walk (hold Shift to run) |
| Space | Jump |
| Left click | Break a block |
| Right click | Place a block |
| 1–8 or wheel | Choose a block |
| R | Return to the start |
| Esc | Pause |

Your world is saved in your browser, on that computer only.

## Code

- `index.html`: the page, menu and hotbar
- `game.js`: graphics, player movement and controls
- `world.js`: block types, terrain and saving
- `textures.js`: draws the block pictures
- `vendor/`: [three.js](https://threejs.org) 0.188.0, minified with esbuild (MIT license)

There is no build step. To run it locally, use `python3 -m http.server` in this folder and open http://localhost:8000.
Pushing to `main` updates the live site.
