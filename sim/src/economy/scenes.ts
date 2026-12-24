import type { Ship, StationModule, World } from "./model";
import type { FactoryType } from "./recipes";
import { atStation } from "./stops";

export function deliveryScene({ crates = 12 }: { crates?: number } = {}): World {
  return {
    time: 0,
    remainder: 0,
    sectors: [
      { id: 0, name: "Tallow Reach", position: { x: -220, y: 0 }, radius: 170 },
      { id: 1, name: "Cinder Shelf", position: { x: 220, y: 0 }, radius: 170 },
    ],
    gates: [{ id: 0, sectors: [0, 1], position: { x: 0, y: 0 } }],
    stations: [
      { id: 0, name: "Larkspur Yard", sectorId: 0, position: { x: -270, y: 50 }, stock: { Fuel: crates }, modules: [] },
      { id: 1, name: "Dunmore Works", sectorId: 1, position: { x: 260, y: -60 }, stock: { Fuel: 0 }, modules: [] },
    ],
    sources: [],
    ships: [{
      id: 0, name: "Wren", capacity: 1, cargo: null,
      job: { kind: "deliver", from: 0, to: 1, ware: "Fuel" },
      activity: { kind: "docking", stop: atStation(0), steps: 0 },
    }],
  };
}

export function shipmentScene({ crates = 12 }: { crates?: number } = {}): World {
  const base = deliveryScene({ crates });
  const [source, destination] = base.stations;
  return {
    ...base,
    sectors: [
      { id: 0, name: "Tallow Reach", position: { x: -380, y: 0 }, radius: 160 },
      { id: 1, name: "Meridian", position: { x: 0, y: 0 }, radius: 160 },
      { id: 2, name: "Cinder Shelf", position: { x: 380, y: 0 }, radius: 160 },
    ],
    gates: [
      { id: 0, sectors: [0, 1], position: { x: -190, y: 0 } },
      { id: 1, sectors: [1, 2], position: { x: 190, y: 0 } },
    ],
    stations: [
      { ...source!, position: { x: -430, y: 50 } },
      { ...destination!, sectorId: 2, position: { x: 420, y: -50 } },
    ],
  };
}

function idleModules(types: FactoryType[]): StationModule[] {
  return types.map((type, id) => ({ id, type, batch: null, rest: 0 }));
}

// Ore runs out before ice, so a long watch also shows a factory slowing down
// and then the fuel plant waiting for canisters.
export function fuelScene(): World {
  const base = shipmentScene({ crates: 2 });
  const [yard, ...others] = base.stations;
  return {
    ...base,
    stations: [
      {
        ...yard!,
        stock: { "Water Ice": 400, "Bauxite Ore": 120, ...yard!.stock },
        modules: idleModules(["Electrolyser", "Water Purifier", "Canister Works", "Fuel Plant"]),
      },
      ...others,
    ],
  };
}

function gatheringShip(id: number, name: string, sourceId: number): Ship {
  return {
    id, name, capacity: 20, cargo: null,
    job: { kind: "gather", sourceId, stationId: 0 },
    activity: { kind: "idle", stop: atStation(0) },
  };
}

// The fuel scene with nothing to work from until the first ships come back.
// Ice and ore are a short hop away. The gas is in the next sector.
export function gatheringScene(): World {
  const base = fuelScene();
  const [yard, ...others] = base.stations;
  return {
    ...base,
    stations: [{ ...yard!, stock: { ...yard!.stock, "Ammonia Gas": 0, "Water Ice": 0, "Bauxite Ore": 0 } }, ...others],
    sources: [
      { id: 0, ware: "Ammonia Gas", sectorId: 1, position: { x: -20, y: 85 } },
      { id: 1, ware: "Water Ice", sectorId: 0, position: { x: -430, y: -70 } },
      { id: 2, ware: "Bauxite Ore", sectorId: 0, position: { x: -290, y: 90 } },
    ],
    ships: [...base.ships, gatheringShip(1, "Heron", 0), gatheringShip(2, "Finch", 1), gatheringShip(3, "Tern", 2)],
  };
}

// The gathering scene with a food station at the far end. No ship brings its
// inputs yet, so it starts with enough to run for a long watch.
export function foodScene(): World {
  const base = gatheringScene();
  const [yard, works] = base.stations;
  return {
    ...base,
    stations: [
      yard!,
      {
        ...works!,
        stock: { ...works!.stock, "Ammonia Gas": 1000, "Bauxite Ore": 1000, "Process Water": 1000 },
        modules: idleModules(["Algae Vats", "Foil Mill", "Food Plant"]),
      },
    ],
  };
}

// The food scene with parts made beside the food. The gas now feeds two
// factories, so there is twice as much. Only the other station makes canisters
// and no ship carries them, so they are stocked too.
export function partsScene(): World {
  const base = foodScene();
  const [yard, works] = base.stations;
  return {
    ...base,
    stations: [
      yard!,
      {
        ...works!,
        stock: { ...works!.stock, "Ammonia Gas": 2000, "Alloy Canisters": 1000 },
        modules: idleModules(["Algae Vats", "Foil Mill", "Binder Reactor", "Food Plant", "Parts Plant"]),
      },
    ],
  };
}
