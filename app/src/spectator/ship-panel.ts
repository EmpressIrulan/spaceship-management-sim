import { economy } from "sim";
import { escapeHtml } from "./html";

const ACTIVITY_NAMES: Record<economy.Activity["kind"], string> = {
  idle: "Waiting", travelling: "Travelling", docking: "Docking", loading: "Loading", unloading: "Unloading",
  gathering: "Gathering",
};

function stopName(world: economy.World, stop: economy.Stop | null): string {
  if (!stop) return "None";
  return stop.kind === "station" ? economy.stationIn(world, stop.id).name : `${economy.sourceIn(world, stop.id).ware} source`;
}

function cargoRows(world: economy.World, ship: economy.Ship): string[][] {
  if (ship.job.kind === "gather") {
    return [["Job", `Gathering ${economy.jobWare(world, ship)}`], ["Hold", `${economy.cargoCount(ship)} of ${ship.capacity}`]];
  }
  return [["Cargo", ship.cargo ? `${ship.cargo.quantity} ${ship.cargo.ware}` : "Empty"]];
}

export function shipPanel(world: economy.World, shipId: number): string {
  const ship = world.ships.find((candidate) => candidate.id === shipId)!;
  const sector = world.sectors.find((candidate) => candidate.id === economy.shipSector(world, ship))!;
  const progress = economy.activityProgress(ship);
  const doing = ACTIVITY_NAMES[ship.activity.kind] + (progress === null ? "" : `, ${Math.floor(progress * 100)}%`);
  const rows = [
    ["Doing", doing],
    ["Next stop", stopName(world, economy.nextStop(ship))],
    ...cargoRows(world, ship),
  ];
  return `<h2>${escapeHtml(ship.name)}</h2><p class="where">Freighter in ${escapeHtml(sector.name)}</p><dl>${rows.map(([label, value]) => `<dt>${label}</dt><dd>${escapeHtml(value!)}</dd>`).join("")}</dl>`;
}
