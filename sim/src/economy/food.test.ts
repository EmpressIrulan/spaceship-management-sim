import { describe, expect, it } from "vitest";
import { advance, foodScene, moduleStatus, stationIn, stockOf, type FactoryType, type ModuleStatus, type WareCounts, type World } from "./index";

const FUEL_STATION = 0;
const FOOD_STATION = 1;
const FUEL_STOCK: WareCounts = { "Water Ice": 100, "Bauxite Ore": 100, "Process Water": 40 };
const FOOD_STOCK: WareCounts = { "Ammonia Gas": 100, "Bauxite Ore": 100, "Process Water": 60 };

// The scene without its ships, so only factories touch the stock.
function twoStations(fuel: WareCounts, food: WareCounts): World {
  const scene = foodScene();
  return { ...scene, ships: [], stations: scene.stations.map((station) => ({ ...station, stock: station.id === FUEL_STATION ? fuel : food })) };
}

function status(world: World, stationId: number, type: FactoryType): ModuleStatus {
  const station = stationIn(world, stationId);
  return moduleStatus(station, station.modules.find((module) => module.type === type)!);
}

function advanceUntil(world: World, done: (world: World) => boolean): World {
  let next = world;
  for (let step = 0; step < 200 * 20; step += 1) {
    if (done(next)) return next;
    next = advance(next, 0.05);
  }
  throw new Error("not reached within 200 seconds");
}

function running(stationId: number, type: FactoryType) {
  return (world: World) => status(world, stationId, type).kind === "running";
}

describe("making food beside a fuel station", () => {
  it("makes Algae Meal and Alloy Foil, each from its own raw ware", () => {
    const start = twoStations({}, { "Ammonia Gas": 5, "Bauxite Ore": 5 });
    const mealOnly = advance(twoStations({}, { "Ammonia Gas": 5 }), 60);
    const foilOnly = advance(twoStations({}, { "Bauxite Ore": 5 }), 60);
    expect(stationIn(mealOnly, FOOD_STATION).stock).toEqual({ "Ammonia Gas": 0, "Algae Meal": 5 });
    expect(stationIn(foilOnly, FOOD_STATION).stock).toEqual({ "Bauxite Ore": 0, "Alloy Foil": 5 });
    expect(stationIn(advance(start, 60), FOOD_STATION).stock).toEqual({ "Ammonia Gas": 0, "Bauxite Ore": 0, "Algae Meal": 5, "Alloy Foil": 5 });
  });

  it("finishes a batch of both products", () => {
    const start = twoStations(FUEL_STOCK, FOOD_STOCK);
    const fed = advanceUntil(start, (world) => stockOf(world, FOOD_STATION, "Food") > 0);
    expect(stockOf(fed, FOOD_STATION, "Food")).toBe(10);
    const fuelled = advanceUntil(start, (world) => stockOf(world, FUEL_STATION, "Fuel") > 0);
    expect(stockOf(fuelled, FUEL_STATION, "Fuel")).toBe(10);
    const later = advance(start, 200);
    expect(stockOf(later, FUEL_STATION, "Food")).toBe(0);
    expect(stockOf(later, FOOD_STATION, "Fuel")).toBe(0);
  });

  it("debits all three food inputs when a batch starts", () => {
    const stock = { "Algae Meal": 7, "Process Water": 8, "Alloy Foil": 9 };
    const world = advanceUntil(twoStations({}, stock), running(FOOD_STATION, "Food Plant"));
    expect(stationIn(world, FOOD_STATION).stock).toEqual({ "Algae Meal": 2, "Process Water": 3, "Alloy Foil": 4 });
  });

  it("takes Process Water only from the plant's own station", () => {
    const food = { "Algae Meal": 5, "Process Water": 5, "Alloy Foil": 5 };
    const fuel = { Hydrogen: 5, "Process Water": 5, "Alloy Canisters": 5 };
    const foodRan = advance(twoStations({ "Process Water": 40 }, food), 60);
    expect(stockOf(foodRan, FOOD_STATION, "Food")).toBe(10);
    expect(stockOf(foodRan, FOOD_STATION, "Process Water")).toBe(0);
    expect(stockOf(foodRan, FUEL_STATION, "Process Water")).toBe(40);
    const fuelRan = advance(twoStations(fuel, { "Process Water": 60 }), 60);
    expect(stockOf(fuelRan, FUEL_STATION, "Fuel")).toBe(10);
    expect(stockOf(fuelRan, FUEL_STATION, "Process Water")).toBe(0);
    expect(stockOf(fuelRan, FOOD_STATION, "Process Water")).toBe(60);
  });

  it("makes no food without Algae Meal, names it, and leaves the fuel station running", () => {
    const start = twoStations(FUEL_STOCK, { "Bauxite Ore": 100, "Process Water": 60, "Alloy Foil": 20 });
    const early = advance(start, 100);
    const late = advance(early, 100);
    for (const world of [early, late]) {
      expect(stockOf(world, FOOD_STATION, "Food")).toBe(0);
      expect(stockOf(world, FOOD_STATION, "Process Water")).toBe(60);
      expect(status(world, FOOD_STATION, "Food Plant")).toEqual({ kind: "missing", inputs: [{ ware: "Algae Meal", needed: 5, held: 0 }] });
    }
    expect(stockOf(early, FUEL_STATION, "Fuel")).toBeGreaterThan(0);
    expect(stockOf(late, FUEL_STATION, "Fuel")).toBeGreaterThan(stockOf(early, FUEL_STATION, "Fuel"));
  });
});

describe("the opening scene", () => {
  it("makes food in every five minutes of the first half hour, with no ship bringing inputs", () => {
    let world = foodScene();
    for (let part = 0; part < 6; part += 1) {
      const next = advance(world, 300);
      expect(stockOf(next, FOOD_STATION, "Food")).toBeGreaterThan(stockOf(world, FOOD_STATION, "Food"));
      world = next;
    }
  });
});
