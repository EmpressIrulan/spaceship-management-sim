import { economy } from "sim";

export const world = economy.advance(economy.deliveryScene(), 80);
export const clicks = [economy.stationIn(world, 1).position];
