import type { StationModule, World } from "./model";
import type { FactoryType } from "./recipes";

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
    ships: [{
      id: 0, name: "Wren", capacity: 1, cargo: null,
      job: { kind: "deliver", from: 0, to: 1, ware: "Fuel" },
      activity: { kind: "docking", stationId: 0, steps: 0 },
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
