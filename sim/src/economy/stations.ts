import type { Station, World } from "./model";
import type { Ware } from "./wares";

export function stationIn(world: World, id: number): Station {
  const station = world.stations.find((candidate) => candidate.id === id);
  if (!station) throw new Error(`no station ${id}`);
  return station;
}

export function stockOf(world: World, stationId: number, ware: Ware): number {
  return stationIn(world, stationId).stock[ware] ?? 0;
}

export function addStock(station: Station, ware: Ware, quantity: number): void {
  station.stock[ware] = (station.stock[ware] ?? 0) + quantity;
}
