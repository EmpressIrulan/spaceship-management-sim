import { economy } from "sim";
import { describe, expect, it } from "vitest";
import { stationPanel } from "./station-panel";

const WORKS = 1;

function worksWith(stock: economy.WareCounts): economy.World {
  const scene = economy.partsScene();
  return { ...scene, ships: [], stations: scene.stations.map((station) => station.id === WORKS ? { ...station, stock } : station) };
}

// The text of one module's row, without its markup.
function row(world: economy.World, type: economy.FactoryType): string {
  const rows = stationPanel(world, WORKS).split("<li>").slice(1);
  return rows.find((candidate) => candidate.includes(`<span>${type}</span>`))!.replace(/<[^>]+>/g, " ");
}

describe("the food and parts station's panel", () => {
  it("shows both final recipes, each using Alloy Foil", () => {
    const world = economy.partsScene();
    expect(row(world, "Food Plant")).toContain("5 Algae Meal + 5 Process Water + 5 Alloy Foil to 10 Food");
    expect(row(world, "Parts Plant")).toContain("5 Alloy Canisters + 5 Alloy Foil + 5 Polymer Binder to 10 Construction Parts");
    expect(row(world, "Binder Reactor")).toContain("5 Ammonia Gas to 5 Polymer Binder");
  });

  it("names missing Polymer Binder on the parts plant and not on the food plant", () => {
    const world = worksWith({ "Algae Meal": 50, "Process Water": 50, "Alloy Canisters": 50, "Alloy Foil": 50 });
    expect(row(world, "Parts Plant")).toContain("Waiting: needs 5 Polymer Binder, has 0 ");
    expect(row(world, "Food Plant")).not.toContain("needs");
    expect(stationPanel(world, WORKS)).toContain("<dt>Polymer Binder</dt><dd>0 crates</dd>");
    expect(stationPanel(world, WORKS)).toContain("<dt>Alloy Foil</dt><dd>50 crates</dd>");
  });
});
