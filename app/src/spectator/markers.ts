import { economy } from "sim";
import { toScreen, type Point, type View } from "./view";

const DOCKED_GAP = 24;
const DOCKED_SPACING = 16;

// Docked ships sit in a row beside the station, so both stay clickable.
export function shipMarker(world: economy.World, view: View, ship: economy.Ship): Point {
  const at = toScreen(view, economy.shipPosition(world, ship));
  const { activity } = ship;
  if (activity.kind === "travelling") return at;
  const row = world.ships.filter((other) => other.activity.kind !== "travelling" && other.activity.stationId === activity.stationId);
  return { x: at.x + DOCKED_GAP + row.findIndex((other) => other.id === ship.id) * DOCKED_SPACING, y: at.y };
}
