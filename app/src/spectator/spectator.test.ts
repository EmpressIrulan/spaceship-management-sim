import { economy } from "sim";
import { describe, expect, it } from "vitest";
import { selectionAt } from "./selection";
import { stationPanel } from "./station-panel";
import { fitView, toScreen } from "./view";

const screen = { width: 1280, height: 720 };

describe("spectator view", () => {
  it("fits both stations on screen, clear of the panel", () => {
    const world = economy.deliveryScene();
    const view = fitView(world, screen);
    for (const station of world.stations) {
      const at = toScreen(view, station.position);
      expect(at.x).toBeGreaterThan(364);
      expect(at.x).toBeLessThan(screen.width);
      expect(at.y).toBeGreaterThan(0);
      expect(at.y).toBeLessThan(screen.height);
    }
  });

  it("selects the station under the pointer and nothing in empty space", () => {
    const world = economy.deliveryScene();
    const view = fitView(world, screen);
    for (const station of world.stations) {
      expect(selectionAt(world, view, toScreen(view, station.position))).toEqual({ kind: "station", id: station.id });
    }
    expect(selectionAt(world, view, { x: 5, y: 5 })).toBeNull();
  });

  it("shows the selected station's current crate count before and after a delivery", () => {
    const start = economy.deliveryScene({ crates: 2 });
    expect(stationPanel(start, 0)).toContain("2 crates");
    expect(stationPanel(start, 1)).toContain("0 crates");
    const end = economy.advance(start, 1000);
    expect(stationPanel(end, 0)).toContain("0 crates");
    expect(stationPanel(end, 1)).toContain("2 crates");
  });
});
