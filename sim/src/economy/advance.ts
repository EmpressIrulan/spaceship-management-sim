import { STEPS_PER_SECOND, STEP_SECONDS } from "./clock";
import type { World } from "./model";
import { stepShip } from "./ships";

function draftOf(world: World): World {
  return {
    ...world,
    stations: world.stations.map((station) => ({ ...station, stock: { ...station.stock } })),
    ships: world.ships.map((ship) => ({ ...ship, activity: { ...ship.activity } })),
  };
}

// The economy's tick. It moves in whole fixed steps, so the frame rate and the
// speed setting never change what happens.
export function advance(world: World, seconds: number): World {
  const available = world.remainder + seconds;
  const steps = Math.floor(available * STEPS_PER_SECOND + 1e-6);
  const draft = draftOf(world);
  for (let step = 0; step < steps; step += 1) {
    draft.time += 1;
    for (const ship of draft.ships) stepShip(draft, ship);
  }
  draft.remainder = Math.max(0, available - steps * STEP_SECONDS);
  return draft;
}
