import { economy } from "sim";

export const world = economy.advance(economy.shipmentScene(), 28);
export const clicks = [economy.shipPosition(world, world.ships[0]!)];
