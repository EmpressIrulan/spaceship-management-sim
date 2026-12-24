import { describe, expect, it } from "vitest";
import { advance, cargoCount, deliveryScene, DOCKING_SECONDS, STEPS_PER_SECOND, TRANSFER_SECONDS, shipPosition, shipSector, stockOf, type World } from "./index";

const SOURCE = 0;
const DESTINATION = 1;

function activityAt(world: World): string {
  return world.ships[0]!.activity.kind;
}

// Steps until `done`, so a check can look at the world the moment something changes.
function advanceUntil(world: World, done: (world: World) => boolean, limitSeconds = 600): World {
  let next = world;
  for (let elapsed = 0; elapsed < limitSeconds; elapsed += 0.05) {
    if (done(next)) return next;
    next = advance(next, 0.05);
  }
  throw new Error(`not reached within ${limitSeconds} seconds`);
}

describe("one delivery", () => {
  it("takes seconds, not an instant, to dock and to move a crate", () => {
    expect(DOCKING_SECONDS).toBeGreaterThanOrEqual(1);
    expect(TRANSFER_SECONDS).toBeGreaterThanOrEqual(1);
  });

  it("starts on its own and takes time to dock and load", () => {
    const start = deliveryScene({ crates: 2 });
    expect(activityAt(start)).toBe("docking");
    const loading = advanceUntil(start, (world) => activityAt(world) === "loading");
    expect(loading.time).toBeGreaterThan(0);
    expect(stockOf(loading, SOURCE, "Fuel")).toBe(2);
    expect(cargoCount(loading.ships[0]!)).toBe(0);
    const loaded = advanceUntil(loading, (world) => activityAt(world) === "travelling");
    expect(loaded.time - loading.time).toBe(TRANSFER_SECONDS * STEPS_PER_SECOND);
    expect(stockOf(loaded, SOURCE, "Fuel")).toBe(1);
    expect(cargoCount(loaded.ships[0]!)).toBe(1);
  });

  it("carries one crate through the gate and delivers it only when unloading ends", () => {
    const loaded = advanceUntil(deliveryScene({ crates: 2 }), (world) => cargoCount(world.ships[0]!) === 1);
    expect(shipSector(loaded, loaded.ships[0]!)).toBe(0);
    const crossed = advanceUntil(loaded, (world) => shipSector(world, world.ships[0]!) === 1);
    expect(shipPosition(crossed, crossed.ships[0]!).x).toBeCloseTo(crossed.gates[0]!.position.x, -1);
    expect(cargoCount(crossed.ships[0]!)).toBe(1);
    expect(stockOf(crossed, SOURCE, "Fuel")).toBe(1);
    expect(stockOf(crossed, DESTINATION, "Fuel")).toBe(0);
    const docking = advanceUntil(crossed, (world) => activityAt(world) === "docking");
    expect(docking.ships[0]!.activity.stop).toEqual({ kind: "station", id: DESTINATION });
    expect(stockOf(docking, DESTINATION, "Fuel")).toBe(0);
    const unloading = advanceUntil(docking, (world) => activityAt(world) === "unloading");
    expect(unloading.time - docking.time).toBe(DOCKING_SECONDS * STEPS_PER_SECOND);
    expect(stockOf(unloading, DESTINATION, "Fuel")).toBe(0);
    const done = advanceUntil(unloading, (world) => activityAt(world) !== "unloading");
    expect(done.time - unloading.time).toBe(TRANSFER_SECONDS * STEPS_PER_SECOND);
    expect(stockOf(done, DESTINATION, "Fuel")).toBe(1);
    expect(cargoCount(done.ships[0]!)).toBe(0);
  });

  it("returns empty, delivers both crates and then nothing more", () => {
    const first = advanceUntil(deliveryScene({ crates: 2 }), (world) => stockOf(world, DESTINATION, "Fuel") === 1);
    const back = advanceUntil(first, (world) => activityAt(world) === "loading");
    expect(shipSector(back, back.ships[0]!)).toBe(0);
    const second = advanceUntil(back, (world) => stockOf(world, DESTINATION, "Fuel") === 2);
    expect(stockOf(second, SOURCE, "Fuel")).toBe(0);
    const later = advance(second, 1000);
    expect(stockOf(later, SOURCE, "Fuel")).toBe(0);
    expect(stockOf(later, DESTINATION, "Fuel")).toBe(2);
    expect(activityAt(later)).toBe("idle");
  });

  it("gives the same world however the time is split, and leaves its input alone", () => {
    const start = deliveryScene({ crates: 2 });
    const before = JSON.parse(JSON.stringify(start));
    const whole = advance(start, 60);
    let split = start;
    for (let i = 0; i < 600; i += 1) split = advance(split, 0.1);
    expect(split.time).toBe(whole.time);
    expect(split.stations).toEqual(whole.stations);
    expect(split.ships).toEqual(whole.ships);
    expect(start).toEqual(before);
  });
});
