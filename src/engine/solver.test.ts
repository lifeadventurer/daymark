import { describe, expect, it } from "vitest";
import { createBoardDefinition } from "./board";
import { createPuzzleSolver } from "./solver";
import type { PieceDefinition } from "./types";

const domino: PieceDefinition = {
  id: "domino",
  cells: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ],
  allowRotation: true,
  allowReflection: false,
};

describe("prepared puzzle solver", () => {
  it("keeps the target, piece count, and returned placements local to each solve", () => {
    const board = createBoardDefinition("row", [
      { x: -1, y: 3, date: 1 },
      { x: 0, y: 3, date: 2 },
      { x: 1, y: 3, date: 3 },
    ]);
    const solve = createPuzzleSolver(board, [domino]);
    expect(solve(2, 1)).toBeUndefined();
    expect(solve(1, 2)).toBeUndefined();
    const first = solve(1, 1);
    expect(first?.[0].origin).toEqual({ x: 0, y: 3 });
    first![0].origin.x = 10;
    expect(solve(3, 1)?.[0].origin).toEqual({ x: -1, y: 3 });
    expect(solve(1, 1)?.[0].origin).toEqual({ x: 0, y: 3 });
  });

  it("requires distinct pieces and leaves blocked cells empty", () => {
    const board = createBoardDefinition("columns", [
      { x: 0, y: 0, date: 1 },
      { x: 0, y: 1, date: 2 },
      { x: 1, y: 0, date: 3 },
      { x: 1, y: 1, playable: false },
      { x: 2, y: 0, date: 4 },
      { x: 2, y: 1, date: 5 },
    ]);
    expect(createPuzzleSolver(board, [domino])(3, 2)).toBeUndefined();
    const solve = createPuzzleSolver(board, [
      domino,
      { ...domino, id: "second" },
    ]);
    expect(solve(3, 1)).toBeUndefined();
    expect(solve(3, 2)).toEqual([
      { pieceId: "domino", origin: { x: 0, y: 0 }, orientation: 1 },
      { pieceId: "second", origin: { x: 2, y: 0 }, orientation: 1 },
    ]);
    expect(solve(1, 2)).toBeUndefined();
  });

  it("keeps cell and piece bits distinct across the 32-bit boundary", () => {
    const board = createBoardDefinition(
      "wide",
      Array.from({ length: 33 }, (_, x) => ({
        x,
        y: 0,
        date: x + 1,
      })),
    );
    const bar = {
      ...domino,
      cells: Array.from({ length: 32 }, (_, x) => ({ x, y: 0 })),
      allowRotation: false,
    };
    const solve = createPuzzleSolver(board, [bar]);
    expect(solve(1, 1)?.[0].origin).toEqual({ x: 1, y: 0 });
    expect(solve(17, 1)).toBeUndefined();
    expect(solve(33, 1)?.[0].origin).toEqual({ x: 0, y: 0 });
  });
});
