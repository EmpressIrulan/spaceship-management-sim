# spaceship-management-sim

A management sim, built from pixel sprites and small movement animations and timers. A ship sent to mine travels to the nearest asteroid, a timer runs while cargo fills, then a return timer while it flies back and unloads. Systems connect to each other the way X4's sectors do, so a ship's route is a hop between connected systems rather than free movement on an open map.

One ship on one route barely produces or sells anything. The game is meant to work at scale: many ships on many routes running in parallel, each a small state machine (idle, travelling out, working, travelling back, unloading) ticking against its own timer.

The end goal is a type of 4X style game where you can take over the galaxy if you wanted to. Bannerlord but with individual standing orders for fleets and ships. After a while and some setup, should run like X4 where you can sit and watch most of your empire grow slowly.

This will also need to simulate an active economy, with each ship being owned by AI (not the generative kind) making actions and building their presence or economy just like the player would.

Working name, no title picked.

The game is being rebuilt as a living economy you watch, one story at a time (Milestone 1). It opens on a sector map where ships gather raw materials and haul goods on their own. Click a station to see what it holds and what its factories are making, or a ship to follow it. Pause and speed buttons are at the top right. The earlier game, with its ship builder and bugs, is still in the source as `app/old-game.html` and `app/src/old-game.ts`, but the build no longer opens it. The sections below on stations and ships describe that earlier game.

## Running it

Needs Node 22.

```sh
npm install
npm run dev      # then open the printed URL
```

`npm run build` writes `dist/index.html`, one self-contained file that opens from the filesystem with no server.

Reference pages: [docs/controls.md](docs/controls.md) lists every key, mouse action and menu, and [docs/design.md](docs/design.md) explains how the code is laid out.

## Tests

```sh
npm run typecheck   # TypeScript across every workspace
npm test            # vitest across every workspace
```

`bash .claude/pre-pr.sh` runs the same install, typecheck and test steps CI does.

## Stations and ships

Use **Build station** to place construction sites in any sector. Select a site to direct supply ships to it; once its first Dock is built, the station can grow from its own site stock. Stations have generated names and can be renamed or removed from their Dock panel. Ship panels show each ship's home station and allow changing it. Miners unload at their home station (into its construction site until Storage exists), and ships built at a Builder start with that station as home. Removing a station clears the home of ships assigned there; those ships show `Home: None` and `Default: None` and hold in place.

Each Dock is 8×12 ship pixels: ships pack into its 96 pixels of room by their own bounding-box size, with no fixed pads. Six starting 4×4 ships fit, or twelve 2×4 ships, or one 8×12 ship. Ships wait outside when no rectangle fits and fly in when room frees up. Extra Dock modules each add another 96 pixels; hover a Dock to see used area and the number of ships inside. A ship too wide or tall for a Dock cannot be assigned that station as home, and keeps its old home.
