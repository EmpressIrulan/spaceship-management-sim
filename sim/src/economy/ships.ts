import { toSteps } from "./clock";
import type { Activity, Ship, World } from "./model";
import { addStock, stationIn } from "./stations";
import { pathTo, shipWaypoint, travelSteps } from "./travel";

export const DOCKING_SECONDS = 3;
export const TRANSFER_SECONDS = 5;

function activitySteps(activity: Exclude<Activity, { kind: "idle" }>): number {
  if (activity.kind === "travelling") return travelSteps(activity.path);
  return toSteps(activity.kind === "docking" ? DOCKING_SECONDS : TRANSFER_SECONDS);
}

// From 0 to 1. Null when the ship has nothing in progress.
export function activityProgress(ship: Ship): number | null {
  if (ship.activity.kind === "idle") return null;
  return Math.min(1, ship.activity.steps / activitySteps(ship.activity));
}

// The station the ship flies to next, or the one it is arriving at. Null while it waits.
export function nextStop(ship: Ship): number | null {
  if (ship.activity.kind === "idle") return null;
  if (ship.activity.kind === "loading") return ship.job.to;
  if (ship.activity.kind === "unloading") return ship.job.from;
  return ship.activity.stationId;
}

export function cargoCount(ship: Ship): number {
  return ship.cargo?.quantity ?? 0;
}

function flyTo(world: World, ship: Ship, stationId: number): void {
  const path = pathTo(world, shipWaypoint(world, ship), stationId);
  if (!path) throw new Error(`${ship.name} has no route to station ${stationId}`);
  ship.activity = { kind: "travelling", stationId, path, steps: 0 };
}

// What a docked ship with nothing in progress does next.
function nextTask(world: World, ship: Ship): void {
  const { job } = ship;
  const stationId = ship.activity.stationId;
  if (ship.cargo) {
    if (stationId === job.to) ship.activity = { kind: "unloading", stationId, steps: 0 };
    else flyTo(world, ship, job.to);
  } else if (stationId !== job.from) {
    flyTo(world, ship, job.from);
  } else if ((stationIn(world, stationId).stock[job.ware] ?? 0) > 0) {
    ship.activity = { kind: "loading", stationId, steps: 0 };
  } else {
    ship.activity = { kind: "idle", stationId };
  }
}

function load(world: World, ship: Ship): void {
  const station = stationIn(world, ship.activity.stationId);
  const quantity = Math.min(ship.capacity, station.stock[ship.job.ware] ?? 0);
  if (quantity === 0) return;
  addStock(station, ship.job.ware, -quantity);
  ship.cargo = { ware: ship.job.ware, quantity };
}

function unload(world: World, ship: Ship): void {
  if (!ship.cargo) return;
  addStock(stationIn(world, ship.activity.stationId), ship.cargo.ware, ship.cargo.quantity);
  ship.cargo = null;
}

export function stepShip(world: World, ship: Ship): void {
  const { activity } = ship;
  if (activity.kind === "idle") {
    nextTask(world, ship);
    return;
  }
  activity.steps += 1;
  if (activity.steps < activitySteps(activity)) return;
  if (activity.kind === "travelling") {
    ship.activity = { kind: "docking", stationId: activity.stationId, steps: 0 };
    return;
  }
  if (activity.kind === "loading") load(world, ship);
  if (activity.kind === "unloading") unload(world, ship);
  nextTask(world, ship);
}
