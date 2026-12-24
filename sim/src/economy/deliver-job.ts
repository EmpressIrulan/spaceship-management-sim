import type { Activity, DeliverJob, Ship, Stop, World } from "./model";
import { stockOf } from "./stations";
import { atStation, sameStop } from "./stops";
import { travelTo } from "./travel";

export function nextDeliverActivity(world: World, ship: Ship, job: DeliverJob): Activity {
  const { stop } = ship.activity;
  const from = atStation(job.from);
  const to = atStation(job.to);
  if (ship.cargo) return sameStop(stop, to) ? { kind: "unloading", stop, steps: 0 } : travelTo(world, ship, to);
  if (!sameStop(stop, from)) return travelTo(world, ship, from);
  return stockOf(world, job.from, job.ware) > 0 ? { kind: "loading", stop, steps: 0 } : { kind: "idle", stop };
}

export function stopAfterDeliverTransfer(job: DeliverJob, unloading: boolean): Stop {
  return atStation(unloading ? job.from : job.to);
}
