import { economy } from "sim";
import { escapeHtml } from "./html";

function stockRows(station: economy.Station): string {
  return economy.WARES.map((ware) => {
    const count = station.stock[ware] ?? 0;
    return `<dt>${ware}</dt><dd>${count} ${count === 1 ? "crate" : "crates"}</dd>`;
  }).join("");
}

export function stationPanel(world: economy.World, stationId: number): string {
  const station = economy.stationIn(world, stationId);
  const sector = world.sectors.find((candidate) => candidate.id === station.sectorId)!;
  return `<h2>${escapeHtml(station.name)}</h2><p class="where">${escapeHtml(sector.name)}</p><h3>In stock</h3><dl>${stockRows(station)}</dl>`;
}
