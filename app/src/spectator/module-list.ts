import { economy } from "sim";
import { escapeHtml } from "./html";

function amounts(counts: economy.WareCounts): string {
  return economy.wareAmounts(counts).map(({ ware, quantity }) => `${quantity} ${ware}`).join(" + ");
}

function statusText(status: economy.ModuleStatus): string {
  if (status.kind === "running") return `Running, ${Math.floor(status.progress * 100)}%`;
  if (status.kind === "missing") {
    return `Waiting: needs ${status.inputs.map(({ ware, needed, held }) => `${needed} ${ware}, has ${held}`).join("; ")}`;
  }
  const reason = status.low.length === 0 ? "resetting" : `low ${status.low.join(", ")}`;
  return `Waiting, ${Math.ceil(status.seconds)} s: ${reason}`;
}

function moduleRow(station: economy.Station, module: economy.StationModule): string {
  const status = economy.moduleStatus(station, module);
  const { inputs, outputs } = economy.RECIPES[module.type];
  return `<li><div class="module"><span>${escapeHtml(module.type)}</span><span class="${status.kind}">${escapeHtml(statusText(status))}</span></div>`
    + `<div class="recipe">${escapeHtml(`${amounts(inputs)} to ${amounts(outputs)}`)}</div></li>`;
}

export function moduleList(station: economy.Station): string {
  if (station.modules.length === 0) return "";
  return `<h3>Modules</h3><ul>${station.modules.map((module) => moduleRow(station, module)).join("")}</ul>`;
}
