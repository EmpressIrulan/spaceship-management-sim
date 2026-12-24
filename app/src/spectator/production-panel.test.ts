import { economy } from "sim";
import { describe, expect, it } from "vitest";
import { stationPanel } from "./station-panel";

const YARD = 0;

function stocked(stock: economy.WareCounts): economy.World {
  const scene = economy.fuelScene();
  return { ...scene, ships: [], stations: scene.stations.map((station) => station.id === YARD ? { ...station, stock } : station) };
}

// The text of one module's row, without its markup.
function row(world: economy.World, type: economy.FactoryType): string {
  const rows = stationPanel(world, YARD).split("<li>").slice(1);
  return rows.find((candidate) => candidate.includes(`<span>${type}</span>`))!.replace(/<[^>]+>/g, " ");
}

describe("a station's factories", () => {
  it("lists every ware its modules use, even with none in stock", () => {
    const panel = stationPanel(stocked({ "Water Ice": 12 }), YARD);
    expect(panel).toContain("<dt>Water Ice</dt><dd>12 crates</dd>");
    for (const ware of ["Bauxite Ore", "Hydrogen", "Process Water", "Alloy Canisters", "Fuel"]) {
      expect(panel).toContain(`<dt>${ware}</dt><dd>0 crates</dd>`);
    }
  });

  it("shows what each module consumes and makes", () => {
    const world = economy.fuelScene();
    expect(row(world, "Electrolyser")).toContain("5 Water Ice to 5 Hydrogen");
    expect(row(world, "Water Purifier")).toContain("5 Water Ice to 5 Process Water");
    expect(row(world, "Canister Works")).toContain("5 Bauxite Ore to 5 Alloy Canisters");
    expect(row(world, "Fuel Plant")).toContain("5 Hydrogen + 5 Process Water + 5 Alloy Canisters to 10 Fuel");
  });

  it("shows a batch in progress", () => {
    expect(row(economy.advance(stocked({ "Water Ice": 100 }), 7), "Electrolyser")).toContain("Running, 50%");
  });

  it("counts down a wait, and blames low stock only when it is low", () => {
    const ample = row(stocked({ "Water Ice": 100 }), "Electrolyser");
    expect(ample).toContain("Waiting, 2 s: resetting");
    expect(ample).not.toContain("low");
    expect(row(economy.advance(stocked({ "Water Ice": 5 }), 5), "Electrolyser")).toContain("Waiting, 15 s: low Water Ice");
  });

  it("names a missing input with what is needed and held", () => {
    const world = stocked({ Hydrogen: 50, "Process Water": 50, "Alloy Canisters": 4 });
    expect(row(world, "Fuel Plant")).toContain("Waiting: needs 5 Alloy Canisters, has 4 ");
    expect(row(stocked({ "Process Water": 5 }), "Fuel Plant")).toContain("needs 5 Hydrogen, has 0; 5 Alloy Canisters, has 0");
  });

  it("has no module list on a station without factories", () => {
    expect(stationPanel(economy.fuelScene(), 1)).not.toContain("Modules");
  });
});
