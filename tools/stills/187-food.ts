import { economy } from "sim";

const scene = economy.foodScene();
// Foil and water on hand but nothing to grow algae from, so the food plant waits for meal alone.
const stock = { "Bauxite Ore": 100, "Process Water": 60, "Alloy Foil": 20, Fuel: 0 };

export const world = economy.advance(
  { ...scene, stations: scene.stations.map((station) => station.id === 1 ? { ...station, stock } : station) },
  40,
);
export const clicks = [economy.stationIn(world, 1).position];
