import { activitySteps } from "./activities";
import { gatherUnit, loadCargo, unloadCargo } from "./cargo";
import { nextDeliverActivity, stopAfterDeliverTransfer } from "./deliver-job";
import { nextGatherActivity, stopAfterGatherTransfer } from "./gather-job";
import type { Activity, Ship, Stop, World } from "./model";
import { stationIn } from "./stations";
import { sourceIn } from "./stops";
import type { Ware } from "./wares";

// The one ware a ship's job moves.
export function jobWare(world: World, { job }: Ship): Ware {
  return job.kind === "deliver" ? job.ware : sourceIn(world, job.sourceId).ware;
}

// The stop the ship flies to next, or the one it is arriving at. Null while it waits.
export function nextStop({ activity, job }: Ship): Stop | null {
  if (activity.kind === "idle") return null;
  if (activity.kind === "travelling" || activity.kind === "docking") return activity.stop;
  const unloading = activity.kind === "unloading";
  return job.kind === "deliver" ? stopAfterDeliverTransfer(job, unloading) : stopAfterGatherTransfer(job, unloading);
}

function nextActivity(world: World, ship: Ship): Activity {
  const { job } = ship;
  return job.kind === "deliver" ? nextDeliverActivity(world, ship, job) : nextGatherActivity(world, ship, job);
}

export function stepShip(world: World, ship: Ship): void {
  const { activity } = ship;
  if (activity.kind !== "idle") {
    activity.steps += 1;
    if (activity.steps < activitySteps(activity)) return;
    // Only stations have docks. A ship reaching a source starts gathering at once.
    if (activity.kind === "travelling" && activity.stop.kind === "station") {
      ship.activity = { kind: "docking", stop: activity.stop, steps: 0 };
      return;
    }
    if (activity.kind === "loading") loadCargo(stationIn(world, activity.stop.id), ship, jobWare(world, ship));
    if (activity.kind === "unloading") unloadCargo(stationIn(world, activity.stop.id), ship);
    if (activity.kind === "gathering") gatherUnit(ship, jobWare(world, ship));
  }
  ship.activity = nextActivity(world, ship);
}
