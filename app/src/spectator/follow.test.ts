import { economy } from "sim";
import { describe, expect, it } from "vitest";
import { clockAfterButton, gameSeconds, INITIAL_CLOCK, type Clock } from "../speed";
import { selectionAt } from "./selection";
import { shipMarker } from "./markers";
import { shipPanel } from "./ship-panel";
import { fitView, toScreen } from "./view";

const screen = { width: 1280, height: 720 };

// Real seconds arrive as display frames, the way the page delivers them.
function play(world: economy.World, clock: Clock, realSeconds: number): economy.World {
  let next = world;
  for (let frame = 0; frame < realSeconds * 60; frame += 1) next = economy.advance(next, gameSeconds(clock, 1 / 60));
  return next;
}

describe("following a shipment", () => {
  it("selects a freighter in flight, and one docked beside its station", () => {
    for (const seconds of [1, 20, 40]) {
      const world = economy.advance(economy.shipmentScene(), seconds);
      const view = fitView(world, screen);
      expect(selectionAt(world, view, shipMarker(world, view, world.ships[0]!))).toEqual({ kind: "ship", id: 0 });
      expect(selectionAt(world, view, toScreen(view, world.stations[0]!.position))).toEqual({ kind: "station", id: 0 });
    }
  });

  it("keeps one selection and a true readout across both crossings", () => {
    let world = economy.advance(economy.shipmentScene(), 12);
    const view = fitView(world, screen);
    const selection = selectionAt(world, view, shipMarker(world, view, world.ships[0]!))!;
    expect(selection.kind).toBe("ship");
    const places: string[] = [];
    while (world.ships[0]!.activity.kind === "travelling") {
      const readout = shipPanel(world, selection.id);
      expect(readout).toContain("Dunmore Works");
      const place = /Freighter in ([^<]+)/.exec(readout)![1]!;
      if (place !== places.at(-1)) places.push(place);
      world = economy.advance(world, 0.25);
    }
    expect(places).toEqual(["Tallow Reach", "Meridian", "Cinder Shelf"]);
  });

  it("shows what the freighter is doing and where it stops next", () => {
    const start = economy.shipmentScene();
    expect(shipPanel(start, 0)).toMatch(/Docking.*Larkspur Yard/s);
    expect(shipPanel(economy.advance(start, 5), 0)).toMatch(/Loading.*Dunmore Works/s);
    expect(shipPanel(economy.advance(start, 20), 0)).toMatch(/Travelling.*Dunmore Works/s);
  });

  it("does 1, 2 and 4 times the work over the same real time", () => {
    const start = economy.shipmentScene();
    const at = (id: "1" | "2" | "4") => play(start, clockAfterButton(INITIAL_CLOCK, id), 9);
    const [one, two, four] = [at("1"), at("2"), at("4")];
    expect(one.time).toBe(9 * economy.STEPS_PER_SECOND);
    expect(two.time).toBe(2 * one.time);
    expect(four.time).toBe(4 * one.time);
    expect(two.ships).toEqual(economy.advance(start, 18).ships);
    expect(four.ships).toEqual(economy.advance(start, 36).ships);
  });

  it.each([["in transit", 20, "travelling"], ["during loading", 5, "loading"]])("holds still when paused %s and resumes at the same speed", (_, seconds, activity) => {
    const world = economy.advance(economy.shipmentScene(), seconds);
    expect(world.ships[0]!.activity.kind).toBe(activity);
    const fast = clockAfterButton(INITIAL_CLOCK, "4");
    const paused = clockAfterButton(fast, "pause");
    const held = play(world, paused, 3);
    expect(economy.shipPosition(held, held.ships[0]!)).toEqual(economy.shipPosition(world, world.ships[0]!));
    expect(economy.activityProgress(held.ships[0]!)).toBe(economy.activityProgress(world.ships[0]!));
    const resumed = clockAfterButton(paused, "pause");
    expect(resumed).toEqual(fast);
    expect(play(held, resumed, 1).time).toBe(world.time + 4 * economy.STEPS_PER_SECOND);
  });
});
