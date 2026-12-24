import { describe, expect, it } from "vitest";
import { advance, cargoCount, GATHER_SECONDS_PER_UNIT, gatheringScene, jobWare, moduleStatus, nextStop, shipPosition, shipSector, sourceIn, STEPS_PER_SECOND, stockOf, type Ship, type Ware, type World } from "./index";

const YARD = 0;
const RAW: Ware[] = ["Ammonia Gas", "Water Ice", "Bauxite Ore"];

function gatherer(world: World, ware: Ware): Ship {
  return world.ships.find((ship) => ship.job.kind === "gather" && jobWare(world, ship) === ware)!;
}

function advanceUntil(world: World, done: (world: World) => boolean, limitSeconds = 300): World {
  let next = world;
  for (let step = 0; step < limitSeconds * 20; step += 1) {
    if (done(next)) return next;
    next = advance(next, 0.05);
  }
  throw new Error(`not reached within ${limitSeconds} seconds`);
}

// The scene without its factories, so only ships touch the raw stock.
function withoutFactories(): World {
  const scene = gatheringScene();
  return { ...scene, stations: scene.stations.map((station) => ({ ...station, modules: [] })) };
}

describe("gathering raw materials", () => {
  it("starts with no raw stock and one ship for each raw ware", () => {
    const scene = gatheringScene();
    for (const ware of RAW) expect(stockOf(scene, YARD, ware)).toBe(0);
    expect(scene.ships.filter((ship) => ship.job.kind === "gather").map((ship) => jobWare(scene, ship)).sort()).toEqual([...RAW].sort());
  });

  it("sends at least one ship through a gate", () => {
    const { sources, stations } = gatheringScene();
    expect(sources.some((source) => source.sectorId !== stations[YARD]!.sectorId)).toBe(true);
  });

  it.each(RAW)("fills with %s at its source, turns back full, unloads it and leaves again", (ware) => {
    const start = withoutFactories();
    const { id, job, capacity } = gatherer(start, ware);
    if (job.kind !== "gather") throw new Error("not a gathering ship");
    const ship = (world: World) => world.ships.find((candidate) => candidate.id === id)!;
    const doing = (kind: string) => (world: World) => ship(world).activity.kind === kind;
    const source = sourceIn(start, job.sourceId);
    const atSource = { kind: "source", id: source.id };
    const atYard = { kind: "station", id: YARD };

    const outbound = advanceUntil(start, doing("travelling"));
    expect(nextStop(ship(outbound))).toEqual(atSource);
    expect(cargoCount(ship(outbound))).toBe(0);

    let world = advanceUntil(outbound, doing("gathering"));
    expect(shipPosition(world, ship(world))).toEqual(source.position);
    expect(shipSector(world, ship(world))).toBe(source.sectorId);
    expect(nextStop(ship(world))).toEqual(atYard);
    const arrived = world.time;
    const fills = [cargoCount(ship(world))];
    while (ship(world).activity.kind === "gathering") {
      world = advance(world, 0.05);
      if (cargoCount(ship(world)) !== fills.at(-1)) fills.push(cargoCount(ship(world)));
    }
    expect(fills).toEqual(Array.from({ length: capacity + 1 }, (_, count) => count));
    expect(world.time - arrived).toBe(capacity * GATHER_SECONDS_PER_UNIT * STEPS_PER_SECOND);
    expect(GATHER_SECONDS_PER_UNIT).toBeGreaterThanOrEqual(0.5);

    expect(ship(world).activity.kind).toBe("travelling");
    expect(ship(world).cargo).toEqual({ ware, quantity: capacity });
    expect(nextStop(ship(world))).toEqual(atYard);
    world = advanceUntil(advanceUntil(world, doing("docking")), doing("unloading"));
    expect(stockOf(world, YARD, ware)).toBe(0);
    expect(nextStop(ship(world))).toEqual(atSource);
    world = advanceUntil(world, doing("travelling"));
    expect(stockOf(world, YARD, ware)).toBe(capacity);
    expect(cargoCount(ship(world))).toBe(0);
    expect(nextStop(ship(world))).toEqual(atSource);
    expect(cargoCount(ship(advanceUntil(world, (next) => cargoCount(ship(next)) > 0)))).toBe(1);
  });

  it("starts an ice-starved factory with the first Water Ice delivery", () => {
    const electrolyser = (world: World) => {
      const yard = world.stations[YARD]!;
      return moduleStatus(yard, yard.modules.find((module) => module.type === "Electrolyser")!);
    };
    const delivering = advanceUntil(gatheringScene(), (world) => gatherer(world, "Water Ice").activity.kind === "unloading");
    expect(electrolyser(delivering)).toEqual({ kind: "missing", inputs: [{ ware: "Water Ice", needed: 5, held: 0 }] });
    const started = advanceUntil(delivering, (world) => electrolyser(world).kind === "running", 30);
    expect(gatherer(started, "Water Ice").activity.kind).not.toBe("unloading");
  });

  it("gives the same world however the time is split, and leaves its input alone", () => {
    const start = advanceUntil(gatheringScene(), (world) => world.ships.some((ship) => ship.activity.kind === "gathering" && cargoCount(ship) === 7));
    const before = JSON.parse(JSON.stringify(start));
    const whole = advance(start, 120);
    let split = start;
    for (let i = 0; i < 1200; i += 1) split = advance(split, 0.1);
    expect(split.time).toBe(whole.time);
    expect(split.stations).toEqual(whole.stations);
    expect(split.ships).toEqual(whole.ships);
    expect(start).toEqual(before);
  });

  it("keeps making fuel in every five minutes of an hour", () => {
    // The freighter only moves fuel between stations, so the total grows only when some is made.
    const fuel = (world: World) => [0, 1].reduce((sum, id) => sum + stockOf(world, id, "Fuel"), 0)
      + world.ships.reduce((sum, ship) => sum + (ship.cargo?.ware === "Fuel" ? ship.cargo.quantity : 0), 0);
    let world = gatheringScene();
    for (let part = 0; part < 12; part += 1) {
      const next = advance(world, 300);
      expect(fuel(next)).toBeGreaterThan(fuel(world));
      world = next;
    }
  });
});
