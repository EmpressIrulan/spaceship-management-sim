import { economy } from "sim";

export const world = economy.advance(economy.partsScene(), 120);
export const clicks = [economy.stationIn(world, 1).position];
