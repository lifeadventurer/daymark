import { getBoardBounds } from "../engine/board";
import { getPlacementCells } from "../engine/placement";
import type { BoardDefinition, RenderedPiece } from "../engine/types";
import type { DateContext } from "./date";

export async function createResultImage(
  board: BoardDefinition,
  date: DateContext,
  stats: string,
  solution?: RenderedPiece[],
): Promise<Blob> {
  // Only the solution button supplies placements. Capture them before awaiting fonts.
  const colors = new Map<string, string>();
  for (const { piece, placement, color } of solution ?? []) {
    for (const { x, y } of getPlacementCells(piece, placement)) {
      colors.set(`${x},${y}`, color);
    }
  }
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 960;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.scale(2, 2);

  const styles = getComputedStyle(document.documentElement);
  const color = (name: string) => styles.getPropertyValue(name).trim();
  const sky = ctx.createLinearGradient(0, 0, 60, 480);
  sky.addColorStop(0, color("--sky"));
  sky.addColorStop(0.55, color("--air"));
  sky.addColorStop(1, color("--horizon"));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 480, 480);
  ctx.fillStyle = color("--paper");
  ctx.beginPath();
  ctx.roundRect(18, 18, 444, 444, 26);
  ctx.fill();

  ctx.fillStyle = color("--ink");
  ctx.textAlign = "center";
  ctx.font = "38px Zeyada, cursive";
  ctx.fillText("Daymark", 240, 62);
  ctx.font = "26px " + color("--display");
  ctx.fillText(
    `${date.monthName} ${date.dateNumber}, ${date.year}`,
    240,
    109,
    390,
  );

  const { minX, minY, maxX, maxY } = getBoardBounds(board);
  const columns = maxX - minX + 1;
  const rows = maxY - minY + 1;
  const step = Math.min(370 / columns, 260 / rows);
  const tiles = ctx.createLinearGradient(130, 138, 310, 390);
  tiles.addColorStop(0, "#6285ae");
  tiles.addColorStop(0.5, "#91b7b5");
  tiles.addColorStop(1, "#e2a464");
  for (const cell of board.cells) {
    if (cell.playable === false) continue;
    const x = 240 + (cell.x - minX - columns / 2) * step;
    const y = 264 + (cell.y - minY - rows / 2) * step;
    const target = cell.date === date.dateNumber;
    ctx.fillStyle = target
      ? color("--target")
      : (colors.get(`${cell.x},${cell.y}`) ?? tiles);
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, step - 4, step - 4, 7);
    ctx.fill();
    if (target) {
      ctx.fillStyle = color("--target-text");
      ctx.font = "bold 18px system-ui";
      ctx.fillText(String(date.dateNumber), x + step / 2, y + step / 2 + 6);
    }
  }
  ctx.fillStyle = color("--text");
  ctx.font = "500 18px system-ui";
  ctx.fillText((solution ? "Solution · " : "Solved · ") + stats, 240, 435, 400);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("PNG unavailable"))),
      "image/png",
    );
  });
}
