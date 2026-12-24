import { economy } from "sim";

const scene = economy.fuelScene();
// Little ore and one canister short, so every kind of module status is in the picture.
const stock = { "Water Ice": 200, "Bauxite Ore": 10, Hydrogen: 20, "Process Water": 20, "Alloy Canisters": 4, Fuel: 2 };

export const world = economy.advance(
  { ...scene, stations: scene.stations.map((station) => station.id === 0 ? { ...station, stock } : station) },
  7,
);
export const clicks = [economy.stationIn(world, 0).position];
