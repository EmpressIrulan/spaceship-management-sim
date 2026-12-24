import { economy } from "sim";
import { toScreen, type Point, type View } from "./view";

export type Selection = { kind: "station"; id: number };

const STATION_REACH = 22;

export function selectionAt(world: economy.World, view: View, point: Point): Selection | null {
  let best: { selection: Selection; distance: number } | null = null;
  for (const station of world.stations) {
    const marker = toScreen(view, station.position);
    const distance = Math.hypot(marker.x - point.x, marker.y - point.y);
    if (distance <= STATION_REACH && (!best || distance < best.distance)) best = { selection: { kind: "station", id: station.id }, distance };
  }
  return best?.selection ?? null;
}
