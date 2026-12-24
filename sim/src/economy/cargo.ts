import type { Ship, Station } from "./model";
import { addStock } from "./stations";
import type { Ware } from "./wares";

export function cargoCount(ship: Ship): number {
  return ship.cargo?.quantity ?? 0;
}

export function loadCargo(station: Station, ship: Ship, ware: Ware): void {
  const quantity = Math.min(ship.capacity, station.stock[ware] ?? 0);
  if (quantity === 0) return;
  addStock(station, ware, -quantity);
  ship.cargo = { ware, quantity };
}

export function unloadCargo(station: Station, ship: Ship): void {
  if (!ship.cargo) return;
  addStock(station, ship.cargo.ware, ship.cargo.quantity);
  ship.cargo = null;
}

// Replaces the cargo, because the world handed to `advance` shares the old one.
export function gatherUnit(ship: Ship, ware: Ware): void {
  ship.cargo = { ware, quantity: cargoCount(ship) + 1 };
}
