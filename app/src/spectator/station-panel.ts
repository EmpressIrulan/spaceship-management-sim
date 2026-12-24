import { economy } from "sim";
import { escapeHtml } from "./html";
import { moduleList } from "./module-list";

// Every ware the station has held or its modules use, so a ware that has run
// out still shows as 0.
function listedWares(station: economy.Station): economy.Ware[] {
  const recipes = station.modules.map((module) => economy.RECIPES[module.type]);
  return economy.WARES.filter((ware) => ware in station.stock || recipes.some(({ inputs, outputs }) => ware in inputs || ware in outputs));
}

function stockRows(station: economy.Station): string {
  return listedWares(station).map((ware) => {
    const count = station.stock[ware] ?? 0;
    return `<dt>${escapeHtml(ware)}</dt><dd>${count} ${count === 1 ? "crate" : "crates"}</dd>`;
  }).join("");
}

export function stationPanel(world: economy.World, stationId: number): string {
  const station = economy.stationIn(world, stationId);
  const sector = world.sectors.find((candidate) => candidate.id === station.sectorId)!;
  return `<h2>${escapeHtml(station.name)}</h2><p class="where">${escapeHtml(sector.name)}</p><h3>In stock</h3><dl>${stockRows(station)}</dl>${moduleList(station)}`;
}
