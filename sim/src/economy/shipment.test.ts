import { describe, expect, it } from "vitest";
import { activityProgress, advance, nextStop, shipmentScene, shipSector, stockOf, type Stop, type World } from "./index";

function sectorsVisited(start: World, done: (world: World) => boolean): number[] {
  const visited = [shipSector(start, start.ships[0]!)];
  let world = start;
  for (let i = 0; i < 6000 && !done(world); i += 1) {
    world = advance(world, 0.05);
    const sector = shipSector(world, world.ships[0]!);
    if (sector !== visited.at(-1)) visited.push(sector);
  }
  expect(done(world)).toBe(true);
  return visited;
}

describe("a shipment across three sectors", () => {
  it("loads in the first sector, crosses the middle one and unloads in the third", () => {
    const start = shipmentScene();
    expect(start.sectors).toHaveLength(3);
    expect(start.gates).toHaveLength(2);
    expect(sectorsVisited(start, (world) => world.ships[0]!.activity.kind === "unloading")).toEqual([0, 1, 2]);
  });

  it("adds the crate at the far station when unloading ends", () => {
    const start = shipmentScene({ crates: 1 });
    sectorsVisited(start, (world) => stockOf(world, 1, "Fuel") === 1);
    expect(stockOf(advance(start, 1000), 1, "Fuel")).toBe(1);
  });

  it("names the next station stop through the whole trip", () => {
    let world = shipmentScene();
    const yard = { kind: "station", id: 0 };
    const works = { kind: "station", id: 1 };
    const stops: Record<string, Stop | null> = {};
    for (let i = 0; i < 6000 && world.ships[0]!.activity.kind !== "unloading"; i += 1) {
      stops[world.ships[0]!.activity.kind + (world.ships[0]!.cargo ? " full" : "")] = nextStop(world.ships[0]!);
      world = advance(world, 0.05);
    }
    expect(stops).toEqual({ docking: yard, loading: works, "travelling full": works, "docking full": works });
    expect(nextStop(world.ships[0]!)).toEqual(yard);
    expect(nextStop(shipmentScene({ crates: 0 }).ships[0]!)).toEqual(yard);
    expect(nextStop(advance(shipmentScene({ crates: 0 }), 10).ships[0]!)).toBeNull();
  });

  it("reports how far along the current activity is", () => {
    const loading = advance(shipmentScene(), 3 + 2.5);
    expect(loading.ships[0]!.activity.kind).toBe("loading");
    expect(activityProgress(loading.ships[0]!)).toBeCloseTo(0.5, 5);
  });
});
