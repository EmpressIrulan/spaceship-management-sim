import { economy } from "sim";
import { toScreen, type Point, type View } from "./view";

const DOCKED_GAP = 24;
const DOCKED_SPACING = 16;

// Ships at a station sit in a row beside it, so both stay clickable. At a source
// the row starts on the spot, since a source cannot be clicked.
export function shipMarker(world: economy.World, view: View, ship: economy.Ship): Point {
  const at = toScreen(view, economy.shipPosition(world, ship));
  const { activity } = ship;
  if (activity.kind === "travelling") return at;
  const row = world.ships.filter((other) => other.activity.kind !== "travelling" && economy.sameStop(other.activity.stop, activity.stop));
  const start = activity.stop.kind === "station" ? DOCKED_GAP : 0;
  return { x: at.x + start + row.findIndex((other) => other.id === ship.id) * DOCKED_SPACING, y: at.y };
}
