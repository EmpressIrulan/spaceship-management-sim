import { economy } from "sim";
import { escapeHtml } from "./html";

const ACTIVITY_NAMES: Record<economy.Activity["kind"], string> = {
  idle: "Waiting", travelling: "Travelling", docking: "Docking", loading: "Loading", unloading: "Unloading",
};

export function shipPanel(world: economy.World, shipId: number): string {
  const ship = world.ships.find((candidate) => candidate.id === shipId)!;
  const sector = world.sectors.find((candidate) => candidate.id === economy.shipSector(world, ship))!;
  const progress = economy.activityProgress(ship);
  const stop = economy.nextStop(ship);
  const doing = ACTIVITY_NAMES[ship.activity.kind] + (progress === null ? "" : `, ${Math.floor(progress * 100)}%`);
  const rows = [
    ["Doing", doing],
    ["Next stop", stop === null ? "None" : economy.stationIn(world, stop).name],
    ["Cargo", ship.cargo ? `${ship.cargo.quantity} ${ship.cargo.ware}` : "Empty"],
  ];
  return `<h2>${escapeHtml(ship.name)}</h2><p class="where">Freighter in ${escapeHtml(sector.name)}</p><dl>${rows.map(([label, value]) => `<dt>${label}</dt><dd>${escapeHtml(value!)}</dd>`).join("")}</dl>`;
}
