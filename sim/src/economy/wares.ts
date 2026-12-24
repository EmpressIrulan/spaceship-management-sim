// Raw wares first, then components, then products. Panels list them in this order.
export const WARES = ["Ammonia Gas", "Water Ice", "Bauxite Ore", "Hydrogen", "Process Water", "Alloy Canisters", "Fuel"] as const;
export type Ware = (typeof WARES)[number];
