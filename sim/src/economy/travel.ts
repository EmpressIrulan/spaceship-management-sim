import { distanceAlong, travelSeconds } from "../motion";
import type { Vec } from "../model";
import { STEP_SECONDS, toSteps } from "./clock";
import type { Activity, Ship, Stop, Waypoint, World } from "./model";
import { stopWaypoint } from "./stops";

type Travelling = Extract<Activity, { kind: "travelling" }>;

function gap(from: Vec, to: Vec): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

// Fewest gates first. Null when no chain of gates joins the two sectors.
function gatesBetween(world: World, from: number, to: number): { point: Vec; sectorId: number }[] | null {
  const routes: { sectorId: number; gates: Waypoint[] }[] = [{ sectorId: from, gates: [] }];
  const seen = new Set([from]);
  for (const route of routes) {
    if (route.sectorId === to) return route.gates;
    for (const gate of world.gates) {
      if (!gate.sectors.includes(route.sectorId)) continue;
      const next = gate.sectors[0] === route.sectorId ? gate.sectors[1] : gate.sectors[0];
      if (seen.has(next)) continue;
      seen.add(next);
      routes.push({ sectorId: next, gates: [...route.gates, { point: gate.position, sectorId: route.sectorId }] });
    }
  }
  return null;
}

function pathTo(world: World, from: Waypoint, stop: Stop): Waypoint[] | null {
  const end = stopWaypoint(world, stop);
  const gates = gatesBetween(world, from.sectorId, end.sectorId);
  return gates && [from, ...gates, end];
}

function pathLength(path: Waypoint[]): number {
  return path.slice(1).reduce((total, waypoint, index) => total + gap(path[index]!.point, waypoint.point), 0);
}

export function travelSteps(path: Waypoint[]): number {
  return toSteps(travelSeconds(pathLength(path)));
}

function pointOnPath(activity: Travelling, extraSeconds: number): Waypoint {
  let left = distanceAlong(pathLength(activity.path), activity.steps * STEP_SECONDS + extraSeconds);
  for (let index = 1; index < activity.path.length; index += 1) {
    const from = activity.path[index - 1]!.point;
    const to = activity.path[index]!;
    const length = gap(from, to.point);
    if (left < length) {
      const part = left / length;
      return { point: { x: from.x + (to.point.x - from.x) * part, y: from.y + (to.point.y - from.y) * part }, sectorId: to.sectorId };
    }
    left -= length;
  }
  return activity.path.at(-1)!;
}

export function shipWaypoint(world: World, ship: Ship, extraSeconds = 0): Waypoint {
  if (ship.activity.kind === "travelling") return pointOnPath(ship.activity, extraSeconds);
  return stopWaypoint(world, ship.activity.stop);
}

export function travelTo(world: World, ship: Ship, stop: Stop): Activity {
  const path = pathTo(world, shipWaypoint(world, ship), stop);
  if (!path) throw new Error(`${ship.name} has no route to ${stop.kind} ${stop.id}`);
  return { kind: "travelling", stop, path, steps: 0 };
}

// Includes the part-step not simulated yet, so a ship glides between steps.
export function shipPosition(world: World, ship: Ship): Vec {
  return shipWaypoint(world, ship, world.remainder).point;
}

export function shipSector(world: World, ship: Ship): number {
  return shipWaypoint(world, ship, world.remainder).sectorId;
}
