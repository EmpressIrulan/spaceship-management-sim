import { cargoCount } from "./cargo";
import { toSteps } from "./clock";
import type { Activity, Ship } from "./model";
import { travelSteps } from "./travel";

export const DOCKING_SECONDS = 3;
export const TRANSFER_SECONDS = 5;
export const GATHER_SECONDS_PER_UNIT = 1;

const SECONDS = {
  docking: DOCKING_SECONDS, loading: TRANSFER_SECONDS, unloading: TRANSFER_SECONDS, gathering: GATHER_SECONDS_PER_UNIT,
};

export function activitySteps(activity: Exclude<Activity, { kind: "idle" }>): number {
  return activity.kind === "travelling" ? travelSteps(activity.path) : toSteps(SECONDS[activity.kind]);
}

// From 0 to 1. Null when the ship has nothing in progress.
export function activityProgress(ship: Ship): number | null {
  if (ship.activity.kind === "idle") return null;
  const part = Math.min(1, ship.activity.steps / activitySteps(ship.activity));
  // Gathering runs one unit at a time, but a watcher cares about the whole hold.
  return ship.activity.kind === "gathering" ? (cargoCount(ship) + part) / ship.capacity : part;
}
