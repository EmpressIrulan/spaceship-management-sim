import { STEPS_PER_SECOND, toSteps } from "./clock";
import type { Station, StationModule } from "./model";
import { RECIPES, wareAmounts, type Recipe } from "./recipes";
import { addStock } from "./stations";
import type { Ware } from "./wares";

const SHORTEST_GAP_SECONDS = 2;
const LONGEST_GAP_SECONDS = 20;
// Stock for this many batches or more counts as ample.
const AMPLE_BATCHES = 6;

export interface MissingInput { ware: Ware; needed: number; held: number }

export type ModuleStatus =
  | { kind: "running"; progress: number }
  | { kind: "missing"; inputs: MissingInput[] }
  // `low` is the ware whose thin stock makes the wait longer. Null when stock is ample.
  | { kind: "waiting"; seconds: number; low: Ware | null };

function missingInputs(station: Station, recipe: Recipe): MissingInput[] {
  return wareAmounts(recipe.inputs)
    .map(({ ware, quantity }) => ({ ware, needed: quantity, held: station.stock[ware] ?? 0 }))
    .filter(({ needed, held }) => held < needed);
}

// The input that covers the fewest batches, and how many it covers.
function scarcestInput(station: Station, recipe: Recipe): { ware: Ware | null; batches: number } {
  let scarcest: { ware: Ware | null; batches: number } = { ware: null, batches: Infinity };
  for (const { ware, quantity } of wareAmounts(recipe.inputs)) {
    const batches = (station.stock[ware] ?? 0) / quantity;
    if (batches < scarcest.batches) scarcest = { ware, batches };
  }
  return scarcest;
}

// Longest with one batch left, shrinking evenly until stock is ample.
function gapSteps(batches: number): number {
  const shortfall = (AMPLE_BATCHES - Math.min(AMPLE_BATCHES, Math.max(1, batches))) / (AMPLE_BATCHES - 1);
  return toSteps(SHORTEST_GAP_SECONDS + (LONGEST_GAP_SECONDS - SHORTEST_GAP_SECONDS) * shortfall);
}

export function moduleStatus(station: Station, module: StationModule): ModuleStatus {
  const recipe = RECIPES[module.type];
  if (module.batch) return { kind: "running", progress: Math.min(1, module.batch.steps / toSteps(recipe.seconds)) };
  const inputs = missingInputs(station, recipe);
  if (inputs.length > 0) return { kind: "missing", inputs };
  const { ware, batches } = scarcestInput(station, recipe);
  return {
    kind: "waiting",
    seconds: Math.max(0, gapSteps(batches) - module.rest) / STEPS_PER_SECOND,
    low: batches < AMPLE_BATCHES ? ware : null,
  };
}

function stepBatch(station: Station, module: StationModule, batch: { steps: number }): void {
  const recipe = RECIPES[module.type];
  batch.steps += 1;
  if (batch.steps < toSteps(recipe.seconds)) return;
  for (const { ware, quantity } of wareAmounts(recipe.outputs)) addStock(station, ware, quantity);
  module.batch = null;
  module.rest = 0;
}

export function stepModule(station: Station, module: StationModule): void {
  if (module.batch) {
    stepBatch(station, module, module.batch);
    return;
  }
  module.rest += 1;
  const recipe = RECIPES[module.type];
  if (missingInputs(station, recipe).length > 0) return;
  if (module.rest < gapSteps(scarcestInput(station, recipe).batches)) return;
  for (const { ware, quantity } of wareAmounts(recipe.inputs)) addStock(station, ware, -quantity);
  module.batch = { steps: 0 };
}
