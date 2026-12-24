import type { Source, Stop, Waypoint, World } from "./model";
import { stationIn } from "./stations";

export function atStation(id: number): Stop {
  return { kind: "station", id };
}

export function atSource(id: number): Stop {
  return { kind: "source", id };
}

export function sameStop(a: Stop, b: Stop): boolean {
  return a.kind === b.kind && a.id === b.id;
}

export function sourceIn(world: World, id: number): Source {
  const source = world.sources.find((candidate) => candidate.id === id);
  if (!source) throw new Error(`no source ${id}`);
  return source;
}

export function stopWaypoint(world: World, stop: Stop): Waypoint {
  const { position, sectorId } = stop.kind === "station" ? stationIn(world, stop.id) : sourceIn(world, stop.id);
  return { point: position, sectorId };
}
