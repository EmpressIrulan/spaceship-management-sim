export const WARES = ["Fuel"] as const;
export type Ware = (typeof WARES)[number];
