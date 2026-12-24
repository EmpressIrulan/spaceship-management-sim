import type { economy } from "sim";
import { shipMarker } from "./markers";
import { toScreen, type Point, type View } from "./view";

export type Selection = { kind: "station" | "ship"; id: number };

const STATION_REACH = 20;
const SHIP_REACH = 16;

// The nearest marker within reach of the pointer.
export function selectionAt(world: economy.World, view: View, point: Point): Selection | null {
  const markers = [
    ...world.stations.map((station) => ({ selection: { kind: "station", id: station.id } as const, at: toScreen(view, station.position), reach: STATION_REACH })),
    ...world.ships.map((ship) => ({ selection: { kind: "ship", id: ship.id } as const, at: shipMarker(world, view, ship), reach: SHIP_REACH })),
  ].map((marker) => ({ ...marker, distance: Math.hypot(marker.at.x - point.x, marker.at.y - point.y) }));
  const near = markers.filter((marker) => marker.distance <= marker.reach).sort((a, b) => a.distance - b.distance);
  return near[0]?.selection ?? null;
}
