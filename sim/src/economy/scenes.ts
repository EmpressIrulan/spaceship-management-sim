import type { World } from "./model";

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
      { id: 0, name: "Larkspur Yard", sectorId: 0, position: { x: -270, y: 50 }, stock: { Fuel: crates } },
      { id: 1, name: "Dunmore Works", sectorId: 1, position: { x: 260, y: -60 }, stock: {} },
    ],
    ships: [{
      id: 0, name: "Wren", capacity: 1, cargo: null,
      job: { kind: "deliver", from: 0, to: 1, ware: "Fuel" },
      activity: { kind: "docking", stationId: 0, steps: 0 },
    }],
  };
}
