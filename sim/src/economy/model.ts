import type { Vec } from "../model";
import type { FactoryType, WareCounts } from "./recipes";
import type { Ware } from "./wares";

export interface Sector { id: number; name: string; position: Vec; radius: number }

// A gate joins two sectors at one point, so flying through it is what changes
// the ship's sector.
export interface Gate { id: number; sectors: [number, number]; position: Vec }

// Modules share their station's stock. `rest` counts the steps since the last
// batch ended, or since the start.
export interface StationModule {
  id: number;
  type: FactoryType;
  batch: { steps: number } | null;
  rest: number;
}

export interface Station {
  id: number;
  name: string;
  sectorId: number;
  position: Vec;
  stock: WareCounts;
  modules: StationModule[];
}

// Where one raw ware is gathered. It never runs out.
export interface Source { id: number; ware: Ware; sectorId: number; position: Vec }

// A place a ship can fly to and stay at.
export type Stop = { kind: "station" | "source"; id: number };

export interface Cargo { ware: Ware; quantity: number }

// The sector is the one the ship is in while flying towards `point`.
export interface Waypoint { point: Vec; sectorId: number }

export type Activity =
  | { kind: "idle"; stop: Stop }
  | { kind: "travelling"; stop: Stop; path: Waypoint[]; steps: number }
  // One round of gathering adds one unit to the hold.
  | { kind: "docking" | "loading" | "unloading" | "gathering"; stop: Stop; steps: number };

export type DeliverJob = { kind: "deliver"; from: number; to: number; ware: Ware };
export type GatherJob = { kind: "gather"; sourceId: number; stationId: number };
export type Job = DeliverJob | GatherJob;

export interface Ship {
  id: number;
  name: string;
  capacity: number;
  cargo: Cargo | null;
  activity: Activity;
  job: Job;
}

export interface World {
  // Whole simulation steps since the start. Integers keep a replay exact.
  time: number;
  // Seconds handed to `advance` that do not fill a step yet.
  remainder: number;
  sectors: Sector[];
  gates: Gate[];
  stations: Station[];
  sources: Source[];
  ships: Ship[];
}
