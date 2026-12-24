import { economy } from "sim";

function iceShip(world: economy.World): economy.Ship {
  return world.ships.find((ship) => economy.jobWare(world, ship) === "Water Ice")!;
}

let gathering = economy.gatheringScene();
while (economy.cargoCount(iceShip(gathering)) < 7) gathering = economy.advance(gathering, 0.05);

export const world = gathering;
export const clicks = [economy.shipPosition(world, iceShip(world))];
