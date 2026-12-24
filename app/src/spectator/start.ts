import { economy } from "sim";
import { gameSeconds } from "../speed";
import { installClockControls } from "./clock-controls";
import { patchHtml } from "./html";
import { drawMap } from "./map-rendering";
import { selectionAt, type Selection } from "./selection";
import { shipPanel } from "./ship-panel";
import { stationPanel } from "./station-panel";
import { fitView, type Screen } from "./view";

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`missing ${selector}`);
  return element;
}

// Opens the map on a world and runs it. There are no orders to give.
export function startSpectator(initial: economy.World): void {
  const canvas = required<HTMLCanvasElement>("#map");
  const panel = required<HTMLElement>("#panel");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable");
  const clock = installClockControls(required<HTMLElement>("#clock"));
  let world = initial;
  let selection: Selection | null = null;
  let lastMs = performance.now();
  let screen: Screen = { width: 0, height: 0 };

  function resize(): void {
    screen = { width: window.innerWidth, height: window.innerHeight };
    canvas.width = Math.round(screen.width * devicePixelRatio);
    canvas.height = Math.round(screen.height * devicePixelRatio);
    ctx!.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  canvas.addEventListener("click", (event) => {
    selection = selectionAt(world, fitView(world, screen), { x: event.offsetX, y: event.offsetY });
  });
  window.addEventListener("resize", resize);
  resize();

  function frame(nowMs: number): void {
    world = economy.advance(world, gameSeconds(clock(), Math.max(0, nowMs - lastMs) / 1000));
    lastMs = nowMs;
    drawMap(ctx!, world, fitView(world, screen), screen, selection);
    panel.hidden = selection === null;
    if (selection) patchHtml(panel, selection.kind === "ship" ? shipPanel(world, selection.id) : stationPanel(world, selection.id));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
