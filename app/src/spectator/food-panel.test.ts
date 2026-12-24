import { economy } from "sim";
import { describe, expect, it } from "vitest";
import { stationPanel } from "./station-panel";

const FUEL_STATION = 0;
const FOOD_STATION = 1;

function foodStationWith(stock: economy.WareCounts): economy.World {
  const scene = economy.foodScene();
  return { ...scene, ships: [], stations: scene.stations.map((station) => station.id === FOOD_STATION ? { ...station, stock } : station) };
}

// The text of one module's row, without its markup.
function row(world: economy.World, stationId: number, type: economy.FactoryType): string {
  const rows = stationPanel(world, stationId).split("<li>").slice(1);
  return rows.find((candidate) => candidate.includes(`<span>${type}</span>`))!.replace(/<[^>]+>/g, " ");
}

describe("the food station's panel", () => {
  it("shows what each module consumes and makes", () => {
    const world = economy.foodScene();
    expect(row(world, FOOD_STATION, "Algae Vats")).toContain("5 Ammonia Gas to 5 Algae Meal");
    expect(row(world, FOOD_STATION, "Foil Mill")).toContain("5 Bauxite Ore to 5 Alloy Foil");
    expect(row(world, FOOD_STATION, "Food Plant")).toContain("5 Algae Meal + 5 Process Water + 5 Alloy Foil to 10 Food");
  });

  it("shows Process Water going into fuel at the other station", () => {
    expect(row(economy.foodScene(), FUEL_STATION, "Fuel Plant")).toContain("5 Hydrogen + 5 Process Water + 5 Alloy Canisters to 10 Fuel");
  });

  it("names missing Algae Meal and nothing else", () => {
    const world = foodStationWith({ "Process Water": 50, "Alloy Foil": 50 });
    expect(row(world, FOOD_STATION, "Food Plant")).toContain("Waiting: needs 5 Algae Meal, has 0 ");
    expect(stationPanel(world, FOOD_STATION)).toContain("<dt>Algae Meal</dt><dd>0 crates</dd>");
    expect(stationPanel(world, FOOD_STATION)).toContain("<dt>Food</dt><dd>0 crates</dd>");
  });
});
