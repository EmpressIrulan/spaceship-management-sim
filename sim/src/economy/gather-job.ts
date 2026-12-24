import { cargoCount } from "./cargo";
import type { Activity, GatherJob, Ship, Stop, World } from "./model";
import { atSource, atStation, sameStop } from "./stops";
import { travelTo } from "./travel";

export function nextGatherActivity(world: World, ship: Ship, job: GatherJob): Activity {
  const { stop } = ship.activity;
  const source = atSource(job.sourceId);
  const station = atStation(job.stationId);
  if (sameStop(stop, station) && ship.cargo) return { kind: "unloading", stop, steps: 0 };
  if (cargoCount(ship) >= ship.capacity) return travelTo(world, ship, station);
  return sameStop(stop, source) ? { kind: "gathering", stop, steps: 0 } : travelTo(world, ship, source);
}

export function stopAfterGatherTransfer(job: GatherJob, unloading: boolean): Stop {
  return unloading ? atSource(job.sourceId) : atStation(job.stationId);
}
