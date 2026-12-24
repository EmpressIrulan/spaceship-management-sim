import type { economy } from "sim";

export interface Point { x: number; y: number }
export interface Screen { width: number; height: number }
export interface View { scale: number; offset: Point }

const MARGIN = 24;
// Kept clear on the left for the panel, unless the window is too narrow.
const PANEL_WIDTH = 364;
const WIDE_ENOUGH = 900;

export function fitView(world: economy.World, screen: Screen): View {
  const left = screen.width >= WIDE_ENOUGH ? PANEL_WIDTH : MARGIN;
  const edges = world.sectors.map(({ position, radius }) => ({
    minX: position.x - radius, maxX: position.x + radius, minY: position.y - radius, maxY: position.y + radius,
  }));
  const minX = Math.min(...edges.map((edge) => edge.minX));
  const maxX = Math.max(...edges.map((edge) => edge.maxX));
  const minY = Math.min(...edges.map((edge) => edge.minY));
  const maxY = Math.max(...edges.map((edge) => edge.maxY));
  const room = { x: screen.width - left - MARGIN, y: screen.height - 2 * MARGIN };
  const scale = Math.max(0.01, Math.min(room.x / (maxX - minX), room.y / (maxY - minY)));
  return {
    scale,
    offset: { x: left + room.x / 2 - ((minX + maxX) / 2) * scale, y: MARGIN + room.y / 2 - ((minY + maxY) / 2) * scale },
  };
}

export function toScreen(view: View, point: Point): Point {
  return { x: point.x * view.scale + view.offset.x, y: point.y * view.scale + view.offset.y };
}
