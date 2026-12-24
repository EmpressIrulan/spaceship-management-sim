import { describe, expect, it } from "vitest";
import { advance, fuelScene, moduleStatus, RECIPES, stockOf, type Station, type Ware, type World } from "./index";

const FUEL_STATION = 0;

// The scene without its freighter, so only factories touch the stock.
function factories(stock: Station["stock"], types?: string[]): World {
  const scene = fuelScene();
  return {
    ...scene,
    ships: [],
    stations: scene.stations.map((station) => station.id === FUEL_STATION
      ? { ...station, stock, modules: station.modules.filter((module) => !types || types.includes(module.type)) }
      : station),
  };
}

function status(world: World, type: string) {
  const station = world.stations.find((candidate) => candidate.id === FUEL_STATION)!;
  return moduleStatus(station, station.modules.find((module) => module.type === type)!);
}

// Seconds at which each batch of the one fitted factory starts and ends.
function batches(world: World, seconds: number): { starts: number[]; ends: number[] } {
  const starts: number[] = [];
  const ends: number[] = [];
  let running = false;
  let next = world;
  for (let step = 1; step <= seconds * 20; step += 1) {
    next = advance(next, 0.05);
    const now = next.stations[FUEL_STATION]!.modules[0]!.batch !== null;
    if (now && !running) starts.push(step / 20);
    if (!now && running) ends.push(step / 20);
    running = now;
  }
  return { starts, ends };
}

describe("making fuel", () => {
  it("uses three separate modules for the components and one for fuel", () => {
    const types = fuelScene().stations[FUEL_STATION]!.modules.map((module) => module.type);
    expect(new Set(types).size).toBe(types.length);
    expect(types.map((type) => [Object.keys(RECIPES[type]!.inputs), Object.keys(RECIPES[type]!.outputs)])).toEqual([
      [["Water Ice"], ["Hydrogen"]],
      [["Water Ice"], ["Process Water"]],
      [["Bauxite Ore"], ["Alloy Canisters"]],
      [["Hydrogen", "Process Water", "Alloy Canisters"], ["Fuel"]],
    ]);
  });

  it("debits raw wares, stocks the components, then makes fuel from all three", () => {
    let world = factories({ "Water Ice": 60, "Bauxite Ore": 30 });
    world = advance(world, 4);
    expect(stockOf(world, FUEL_STATION, "Water Ice")).toBe(50);
    expect(stockOf(world, FUEL_STATION, "Bauxite Ore")).toBe(25);
    const seen = new Set<Ware>();
    let beforeFuelStart: World | null = null;
    while (stockOf(world, FUEL_STATION, "Fuel") === 0 && world.time < 20 * 200) {
      for (const ware of ["Hydrogen", "Process Water", "Alloy Canisters"] as const) if (stockOf(world, FUEL_STATION, ware) >= 5) seen.add(ware);
      const next = advance(world, 0.05);
      if (status(world, "Fuel Plant").kind !== "running" && status(next, "Fuel Plant").kind === "running") {
        beforeFuelStart = world;
        for (const ware of ["Hydrogen", "Process Water", "Alloy Canisters"] as const) {
          expect(stockOf(next, FUEL_STATION, ware)).toBe(stockOf(world, FUEL_STATION, ware) - 5);
        }
      }
      world = next;
    }
    expect(seen.size).toBe(3);
    expect(beforeFuelStart).not.toBeNull();
    expect(stockOf(world, FUEL_STATION, "Fuel")).toBe(10);
  });

  it("keeps starting batches with nobody watching", () => {
    const world = advance(factories({ "Water Ice": 400, "Bauxite Ore": 200 }), 300);
    expect(stockOf(world, FUEL_STATION, "Fuel")).toBeGreaterThanOrEqual(30);
  });

  it("waits longer between batches on a low reserve but runs each batch at the same pace", () => {
    const ample = batches(factories({ "Water Ice": 1000 }, ["Electrolyser"]), 120);
    const low = batches(factories({ "Water Ice": 15 }, ["Electrolyser"]), 120);
    expect(low.ends).toHaveLength(3);
    const length = (run: typeof ample, index: number) => run.ends[index]! - run.starts[index]!;
    const wait = (run: typeof ample, index: number) => run.starts[index + 1]! - run.ends[index]!;
    for (const index of [0, 1, 2]) expect(length(low, index)).toBeCloseTo(length(ample, index), 5);
    for (const index of [0, 1]) expect(wait(low, index)).toBeGreaterThan(wait(ample, index) * 2);
    expect(wait(low, 1)).toBeGreaterThan(wait(low, 0));
  });

  it("starts nothing on too little of one input and names it", () => {
    const start = factories({ Hydrogen: 50, "Process Water": 50, "Alloy Canisters": 4 }, ["Fuel Plant"]);
    const world = advance(start, 200);
    expect(world.stations[FUEL_STATION]!.stock).toEqual(start.stations[FUEL_STATION]!.stock);
    expect(status(world, "Fuel Plant")).toEqual({ kind: "missing", inputs: [{ ware: "Alloy Canisters", needed: 5, held: 4 }] });
  });

  it("gives the same world however the time is split, and leaves its input alone", () => {
    const start = advance(fuelScene(), 5);
    const before = JSON.parse(JSON.stringify(start));
    const whole = advance(start, 60);
    let split = start;
    for (let i = 0; i < 600; i += 1) split = advance(split, 0.1);
    expect(split.stations).toEqual(whole.stations);
    expect(split.ships).toEqual(whole.ships);
    expect(start).toEqual(before);
  });

  it("names every ware that is tied for scarcest", () => {
    const world = factories({ Hydrogen: 5, "Process Water": 5, "Alloy Canisters": 50 }, ["Fuel Plant"]);
    expect(status(world, "Fuel Plant")).toMatchObject({ kind: "waiting", low: ["Hydrogen", "Process Water"] });
  });

  it("gives the last batch of a shared input to one factory only", () => {
    const world = advance(factories({ "Water Ice": 5 }, ["Electrolyser", "Water Purifier"]), 25);
    expect(stockOf(world, FUEL_STATION, "Water Ice")).toBe(0);
    expect(status(world, "Electrolyser").kind).toBe("running");
    expect(status(world, "Water Purifier")).toEqual({ kind: "missing", inputs: [{ ware: "Water Ice", needed: 5, held: 0 }] });
  });
});
