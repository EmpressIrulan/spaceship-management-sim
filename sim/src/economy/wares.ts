// Raw wares first, then components, then products. Panels list them in this order.
export const WARES = [
  "Ammonia Gas", "Water Ice", "Bauxite Ore",
  "Hydrogen", "Algae Meal", "Process Water", "Alloy Canisters", "Alloy Foil", "Polymer Binder",
  "Fuel", "Food", "Construction Parts",
] as const;
export type Ware = (typeof WARES)[number];
