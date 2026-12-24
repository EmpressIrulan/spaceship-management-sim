import type { economy } from "sim";
import { shipMarker } from "./markers";
import type { Selection } from "./selection";
import { toScreen, type Point, type Screen, type View } from "./view";

const SECTOR_FILLS = ["#13294b", "#0f3a40", "#3a2020"];
const SELECTED = "#facc15";

function circle(ctx: CanvasRenderingContext2D, centre: Point, radius: number): void {
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
}

function drawSectors(ctx: CanvasRenderingContext2D, world: economy.World, view: View): void {
  world.sectors.forEach((sector, index) => {
    const centre = toScreen(view, sector.position);
    circle(ctx, centre, sector.radius * view.scale);
    ctx.fillStyle = SECTOR_FILLS[index % SECTOR_FILLS.length]!;
    ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "15px monospace";
    ctx.fillText(sector.name, centre.x, centre.y - sector.radius * view.scale + 32);
  });
}

function drawGates(ctx: CanvasRenderingContext2D, world: economy.World, view: View): void {
  for (const gate of world.gates) {
    const at = toScreen(view, gate.position);
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    for (const id of gate.sectors) {
      const end = toScreen(view, world.sectors.find((sector) => sector.id === id)!.position);
      ctx.beginPath();
      ctx.moveTo(at.x, at.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineWidth = 3;
    circle(ctx, at, 9);
    ctx.fillStyle = "#0b1220";
    ctx.fill();
    ctx.stroke();
  }
}

// The same faint dot for every source. What it holds shows on the ship that works it.
function drawSources(ctx: CanvasRenderingContext2D, world: economy.World, view: View): void {
  ctx.fillStyle = "#64748b";
  for (const source of world.sources) {
    circle(ctx, toScreen(view, source.position), 3);
    ctx.fill();
  }
}

function drawStations(ctx: CanvasRenderingContext2D, world: economy.World, view: View, selection: Selection | null): void {
  for (const station of world.stations) {
    const at = toScreen(view, station.position);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(at.x - 7, at.y - 7, 14, 14);
    if (selection?.kind === "station" && selection.id === station.id) {
      ctx.strokeStyle = SELECTED;
      ctx.lineWidth = 2;
      ctx.strokeRect(at.x - 12, at.y - 12, 24, 24);
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "13px monospace";
    ctx.fillText(station.name, at.x, at.y + 30);
  }
}

function drawShips(ctx: CanvasRenderingContext2D, world: economy.World, view: View, selection: Selection | null): void {
  for (const ship of world.ships) {
    const at = shipMarker(world, view, ship);
    ctx.fillStyle = "#fb923c";
    ctx.strokeStyle = "#0b1220";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(at.x, at.y - 7);
    ctx.lineTo(at.x + 6, at.y + 6);
    ctx.lineTo(at.x - 6, at.y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (selection?.kind === "ship" && selection.id === ship.id) {
      ctx.strokeStyle = SELECTED;
      ctx.lineWidth = 2;
      circle(ctx, at, 13);
      ctx.stroke();
    }
  }
}

export function drawMap(ctx: CanvasRenderingContext2D, world: economy.World, view: View, screen: Screen, selection: Selection | null): void {
  ctx.clearRect(0, 0, screen.width, screen.height);
  ctx.textAlign = "center";
  drawSectors(ctx, world, view);
  drawGates(ctx, world, view);
  drawSources(ctx, world, view);
  drawStations(ctx, world, view, selection);
  drawShips(ctx, world, view, selection);
}
