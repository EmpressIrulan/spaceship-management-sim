import { WARES, type Ware } from "./wares";

export type FactoryType =
  | "Electrolyser" | "Water Purifier" | "Canister Works" | "Fuel Plant"
  | "Algae Vats" | "Foil Mill" | "Food Plant"
  | "Binder Reactor" | "Parts Plant";
export type WareCounts = Partial<Record<Ware, number>>;
export interface Recipe { inputs: WareCounts; outputs: WareCounts; seconds: number }

const COMPONENT_SECONDS = 10;
const PRODUCT_SECONDS = 15;

export const RECIPES: Record<FactoryType, Recipe> = {
  Electrolyser: { inputs: { "Water Ice": 5 }, outputs: { Hydrogen: 5 }, seconds: COMPONENT_SECONDS },
  "Water Purifier": { inputs: { "Water Ice": 5 }, outputs: { "Process Water": 5 }, seconds: COMPONENT_SECONDS },
  "Canister Works": { inputs: { "Bauxite Ore": 5 }, outputs: { "Alloy Canisters": 5 }, seconds: COMPONENT_SECONDS },
  "Fuel Plant": {
    inputs: { Hydrogen: 5, "Process Water": 5, "Alloy Canisters": 5 },
    outputs: { Fuel: 10 },
    seconds: PRODUCT_SECONDS,
  },
  "Algae Vats": { inputs: { "Ammonia Gas": 5 }, outputs: { "Algae Meal": 5 }, seconds: COMPONENT_SECONDS },
  "Foil Mill": { inputs: { "Bauxite Ore": 5 }, outputs: { "Alloy Foil": 5 }, seconds: COMPONENT_SECONDS },
  "Food Plant": {
    inputs: { "Algae Meal": 5, "Process Water": 5, "Alloy Foil": 5 },
    outputs: { Food: 10 },
    seconds: PRODUCT_SECONDS,
  },
  "Binder Reactor": { inputs: { "Ammonia Gas": 5 }, outputs: { "Polymer Binder": 5 }, seconds: COMPONENT_SECONDS },
  "Parts Plant": {
    inputs: { "Polymer Binder": 5, "Alloy Canisters": 5, "Alloy Foil": 5 },
    outputs: { "Construction Parts": 10 },
    seconds: PRODUCT_SECONDS,
  },
};

export function wareAmounts(counts: WareCounts): { ware: Ware; quantity: number }[] {
  return WARES.flatMap((ware) => counts[ware] === undefined ? [] : [{ ware, quantity: counts[ware] }]);
}
