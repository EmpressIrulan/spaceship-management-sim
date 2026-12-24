import { describe, expect, it } from "vitest";
import { advance, moduleStatus, partsScene, RECIPES, stationIn, stockOf, wareAmounts, type FactoryType, type ModuleStatus, type Ware, type WareCounts, type World } from "./index";

const FUEL_STATION = 0;
const WORKS = 1;
const RAW: Ware[] = ["Ammonia Gas", "Water Ice", "Bauxite Ore"];
const COMPONENTS: Ware[] = ["Hydrogen", "Algae Meal", "Process Water", "Alloy Canisters", "Alloy Foil", "Polymer Binder"];
const PRODUCTS: Ware[] = ["Fuel", "Food", "Construction Parts"];
const FUEL_RAW: WareCounts = { "Water Ice": 100, "Bauxite Ore": 100 };

// The scene without its ships, so only factories touch the stock.
function twoStations(fuel: WareCounts, works: WareCounts): World {
  const scene = partsScene();
  return { ...scene, ships: [], stations: scene.stations.map((station) => ({ ...station, stock: station.id === FUEL_STATION ? fuel : works })) };
}

function status(world: World, stationId: number, type: FactoryType): ModuleStatus {
  const station = stationIn(world, stationId);
  return moduleStatus(station, station.modules.find((module) => module.type === type)!);
}

function makersOf(ware: Ware): FactoryType[] {
  return (Object.keys(RECIPES) as FactoryType[]).filter((type) => ware in RECIPES[type].outputs);
}

function inputsOf(product: Ware): Ware[] {
  return wareAmounts(RECIPES[makersOf(product)[0]!].inputs).map(({ ware }) => ware);
}

describe("the recipes of the three products", () => {
  it("makes each of the six components in its own factory type", () => {
    const makers = COMPONENTS.map(makersOf);
    expect(makers.map((types) => types.length)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(new Set(makers.flat()).size).toBe(6);
    for (const type of makers.flat()) expect(Object.keys(RECIPES[type].outputs)).toHaveLength(1);
  });

  it("gives each product one input of its own and one shared with each other product", () => {
    expect(new Set(PRODUCTS.flatMap(inputsOf))).toEqual(new Set(COMPONENTS));
    for (const product of PRODUCTS) {
      const inputs = inputsOf(product);
      const others = PRODUCTS.filter((other) => other !== product).map(inputsOf);
      expect(inputs).toHaveLength(3);
      expect(inputs.filter((ware) => !others.flat().includes(ware))).toHaveLength(1);
      for (const other of others) expect(inputs.filter((ware) => other.includes(ware))).toHaveLength(1);
    }
  });

  it("feeds each raw ware into at least two component recipes", () => {
    const componentRecipes = COMPONENTS.map((ware) => RECIPES[makersOf(ware)[0]!]);
    for (const raw of RAW) expect(componentRecipes.filter(({ inputs }) => raw in inputs).length).toBeGreaterThanOrEqual(2);
  });
});

describe("making parts and food at one station", () => {
  it("makes Polymer Binder from Ammonia Gas", () => {
    const world = advance(twoStations({}, { "Ammonia Gas": 10 }), 60);
    expect(stationIn(world, WORKS).stock).toEqual({ "Ammonia Gas": 0, "Algae Meal": 5, "Polymer Binder": 5 });
  });

  it("debits all three parts inputs when a batch starts and adds 10 parts when it ends", () => {
    const stock = { "Polymer Binder": 7, "Alloy Canisters": 8, "Alloy Foil": 9 };
    let world = twoStations({}, stock);
    for (let step = 0; step < 60 * 20 && status(world, WORKS, "Parts Plant").kind !== "running"; step += 1) world = advance(world, 0.05);
    expect(stationIn(world, WORKS).stock).toEqual({ "Polymer Binder": 2, "Alloy Canisters": 3, "Alloy Foil": 4 });
    expect(stationIn(advance(world, 15), WORKS).stock).toEqual({ "Polymer Binder": 2, "Alloy Canisters": 3, "Alloy Foil": 4, "Construction Parts": 10 });
  });

  it("finishes a batch of all three products from raw stock", () => {
    // No module at the works makes Process Water or Alloy Canisters, and no ship
    // brings them, so both can only come from the stock placed there by hand.
    // Every other component is made during the run.
    const placed = { "Process Water": 60, "Alloy Canisters": 60 };
    const start = twoStations(FUEL_RAW, { "Ammonia Gas": 100, "Bauxite Ore": 100, ...placed });
    const types = stationIn(start, WORKS).modules.map((module) => module.type);
    for (const ware of Object.keys(placed) as Ware[]) expect(types).not.toContain(makersOf(ware)[0]);
    const end = advance(start, 200);
    expect(stockOf(end, FUEL_STATION, "Fuel")).toBeGreaterThanOrEqual(10);
    expect(stockOf(end, WORKS, "Food")).toBeGreaterThanOrEqual(10);
    expect(stockOf(end, WORKS, "Construction Parts")).toBeGreaterThanOrEqual(10);
  });

  it("draws the foil for both plants from the same stock", () => {
    const others = { "Algae Meal": 10, "Process Water": 10, "Polymer Binder": 10, "Alloy Canisters": 10 };
    const both = advance(twoStations({}, { ...others, "Alloy Foil": 10 }), 60);
    expect(stationIn(both, WORKS).stock).toEqual({
      "Algae Meal": 5, "Process Water": 5, "Polymer Binder": 5, "Alloy Canisters": 5, "Alloy Foil": 0, Food: 10, "Construction Parts": 10,
    });
    // Foil for one batch: whichever plant takes it leaves the other short.
    const one = advance(twoStations({}, { ...others, "Alloy Foil": 5 }), 60);
    expect(stockOf(one, WORKS, "Food") + stockOf(one, WORKS, "Construction Parts")).toBe(10);
    const short = (["Food Plant", "Parts Plant"] as const).map((type) => status(one, WORKS, type));
    for (const plant of short) expect(plant).toEqual({ kind: "missing", inputs: [{ ware: "Alloy Foil", needed: 5, held: 0 }] });
  });

  it("holds up only parts when there is no binder and no gas to make it from", () => {
    // Algae Meal is stocked because the gas it is made from would also make binder.
    const start = twoStations(FUEL_RAW, { "Bauxite Ore": 100, "Algae Meal": 60, "Process Water": 60, "Alloy Canisters": 60 });
    const end = advance(start, 200);
    expect(status(end, WORKS, "Parts Plant")).toEqual({ kind: "missing", inputs: [{ ware: "Polymer Binder", needed: 5, held: 0 }] });
    expect(stockOf(end, WORKS, "Construction Parts")).toBe(0);
    expect(stockOf(end, WORKS, "Alloy Canisters")).toBe(60);
    expect(stockOf(end, WORKS, "Food")).toBeGreaterThanOrEqual(10);
    expect(stockOf(end, FUEL_STATION, "Fuel")).toBeGreaterThanOrEqual(10);
  });
});

describe("the opening scene", () => {
  it("makes food and parts in every five minutes of the first half hour, with no ship bringing inputs", () => {
    let world = partsScene();
    for (let part = 0; part < 6; part += 1) {
      const next = advance(world, 300);
      for (const ware of ["Food", "Construction Parts"] as const) {
        expect(stockOf(next, WORKS, ware)).toBeGreaterThan(stockOf(world, WORKS, ware));
      }
      world = next;
    }
  });
});
