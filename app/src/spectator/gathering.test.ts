import { economy } from "sim";
import { describe, expect, it } from "vitest";
import { drawMap } from "./map-rendering";
import { shipMarker } from "./markers";
import { selectionAt } from "./selection";
import { shipPanel } from "./ship-panel";
import { fitView, toScreen } from "./view";

const screen = { width: 1280, height: 720 };

function iceShip(world: economy.World): economy.Ship {
  return world.ships.find((ship) => ship.job.kind === "gather" && economy.jobWare(world, ship) === "Water Ice")!;
}

function whenHolding(count: number): economy.World {
  let world = economy.gatheringScene();
  while (economy.cargoCount(iceShip(world)) < count) world = economy.advance(world, 0.05);
  return world;
}

// Every canvas call and style change the map makes, in order.
function drawn(world: economy.World): { log: unknown[]; texts: string[] } {
  const log: unknown[] = [];
  const texts: string[] = [];
  const ctx = new Proxy({}, {
    get: (_, name) => (...args: unknown[]) => {
      log.push([name, ...args]);
      if (name === "fillText") texts.push(String(args[0]));
    },
    set: (_, name, value) => { log.push([name, value]); return true; },
  }) as CanvasRenderingContext2D;
  drawMap(ctx, world, fitView(world, screen), screen, null);
  return { log, texts };
}

describe("watching a ship gather", () => {
  it("shows the raw ware, the hold filling and where it goes next", () => {
    const world = whenHolding(7);
    const panel = shipPanel(world, iceShip(world).id);
    expect(panel).toContain("Gathering Water Ice");
    expect(panel).toContain("<dt>Hold</dt><dd>7 of 20</dd>");
    expect(panel).toContain("<dt>Doing</dt><dd>Gathering, 35%</dd>");
    expect(panel).toContain("<dt>Next stop</dt><dd>Larkspur Yard</dd>");
  });

  it("keeps the ware and an empty hold on show while it flies out", () => {
    const world = economy.advance(economy.gatheringScene(), 2);
    const panel = shipPanel(world, iceShip(world).id);
    expect(panel).toContain("Gathering Water Ice");
    expect(panel).toContain("<dt>Hold</dt><dd>0 of 20</dd>");
    expect(panel).toContain("<dt>Next stop</dt><dd>Water Ice source</dd>");
  });

  it("sits on its source while it gathers", () => {
    const world = whenHolding(7);
    const view = fitView(world, screen);
    const { stop } = iceShip(world).activity;
    expect(stop.kind).toBe("source");
    expect(shipMarker(world, view, iceShip(world))).toEqual(toScreen(view, economy.sourceIn(world, stop.id).position));
  });

  it("can be selected in flight, at its source and at the station", () => {
    const seen = new Set<string>();
    let world = economy.gatheringScene();
    const { id } = iceShip(world);
    while (seen.size < 4 && world.time < 20 * 100) {
      world = economy.advance(world, 1);
      const view = fitView(world, screen);
      const ship = iceShip(world);
      seen.add(ship.activity.kind);
      // Alone, because two ships can pass through the same point.
      const alone = { ...world, ships: [ship] };
      expect(selectionAt(alone, view, shipMarker(alone, view, ship))).toEqual({ kind: "ship", id });
    }
    expect([...seen].sort()).toEqual(["docking", "gathering", "travelling", "unloading"]);
  });

  it("keeps two ships at one source apart", () => {
    const world = whenHolding(3);
    const ship = iceShip(world);
    const twin = { ...ship, id: 99 };
    const both = { ...world, ships: [ship, twin] };
    const view = fitView(both, screen);
    expect(selectionAt(both, view, shipMarker(both, view, ship))).toEqual({ kind: "ship", id: ship.id });
    expect(selectionAt(both, view, shipMarker(both, view, twin))).toEqual({ kind: "ship", id: 99 });
  });

  it("draws a gathering ship exactly like the freighter", () => {
    const world = economy.gatheringScene();
    const freighter = world.ships.find((ship) => ship.job.kind === "deliver")!;
    const activity: economy.Activity = { kind: "idle", stop: economy.atStation(0) };
    const only = (ship: economy.Ship) => drawn({ ...world, ships: [{ ...ship, activity }] }).log;
    expect(only(iceShip(world))).toEqual(only(freighter));
    expect(only(freighter).length).toBeGreaterThan(drawn({ ...world, ships: [] }).log.length);
  });

  it("labels only sectors and stations, and does not select a source", () => {
    const world = economy.gatheringScene();
    const names = [...world.sectors, ...world.stations].map((place) => place.name);
    expect(drawn(whenHolding(3)).texts.sort()).toEqual(names.sort());
    const view = fitView(world, screen);
    for (const { position } of world.sources) {
      const at = { x: position.x * view.scale + view.offset.x, y: position.y * view.scale + view.offset.y };
      expect(selectionAt({ ...world, ships: [] }, view, at)).toBeNull();
    }
  });
});
