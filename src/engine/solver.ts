import { getBoardBounds } from "./board";
import { generateOrientations } from "./geometry";
import { isBoardStateLegal } from "./placement";
import type { BoardDefinition, PieceDefinition, PiecePlacement } from "./types";

interface PlacementCandidate {
  placement: PiecePlacement;
  mask: bigint;
}

/** Prepare every in-bounds placement once for a board and its piece pool. */
export function createPuzzleSolver(
  board: BoardDefinition,
  pieces: PieceDefinition[],
) {
  const piecesById = new Map(pieces.map((piece) => [piece.id, piece]));
  const bounds = getBoardBounds(board);
  const cells = board.cells
    .filter((cell) => cell.playable !== false)
    .map((cell, index) => ({
      ...cell,
      bit: 1n << BigInt(index),
      candidates: [] as PlacementCandidate[],
    }));
  const dates = cells.filter((cell) => cell.date !== undefined);
  const dateMask = dates.reduce((mask, cell) => mask | cell.bit, 0n);
  const byPosition = new Map(
    cells.map((cell) => [`${cell.x},${cell.y}`, cell]),
  );

  // A candidate reserves its cells and its piece. BigInt keeps these bits
  // distinct even when the board and pool together have more than 32 entries.
  for (const [index, piece] of [...piecesById.values()].entries()) {
    const pieceBit = 1n << BigInt(cells.length + index);
    const orientations = generateOrientations(piece);
    for (const [orientation, shape] of orientations.entries()) {
      for (let y = bounds.minY; y <= bounds.maxY; y++) {
        for (let x = bounds.minX; x <= bounds.maxX; x++) {
          const covered = shape.map((point) =>
            byPosition.get(`${x + point.x},${y + point.y}`),
          );
          if (!covered.every((cell) => cell !== undefined)) continue;

          const candidate = {
            placement: { pieceId: piece.id, orientation, origin: { x, y } },
            mask: covered.reduce((mask, cell) => mask | cell.bit, pieceBit),
          };
          for (const cell of covered) cell.candidates.push(candidate);
        }
      }
    }
  }

  return function solve(
    targetDate: number,
    requiredPieceCount: number,
  ): PiecePlacement[] | undefined {
    const target = dates.find((cell) => cell.date === targetDate);
    if (!target) return undefined;

    const placements: PiecePlacement[] = [];
    const failedStates = new Set<bigint>();

    function search(occupied: bigint): boolean {
      if (placements.length === requiredPieceCount) {
        // Confirm each full cover with the same checks used during play.
        return (
          (occupied & dateMask) === dateMask &&
          isBoardStateLegal(board, piecesById, placements, targetDate)
        );
      }
      if (failedStates.has(occupied)) return false;

      // Branch on the uncovered date with the fewest remaining options.
      // Stop counting as soon as a date cannot beat our current choice.
      let next: PlacementCandidate[] | undefined;
      let fewest = Infinity;
      for (const cell of dates) {
        if (occupied & cell.bit) continue;
        let count = 0;
        for (const candidate of cell.candidates) {
          if (!(candidate.mask & occupied)) count++;
          if (count >= fewest) break;
        }
        if (count === 0) {
          failedStates.add(occupied);
          return false;
        }
        if (count < fewest) {
          next = cell.candidates;
          fewest = count;
        }
      }

      if (!next) return false;

      for (const candidate of next) {
        if (candidate.mask & occupied) continue;
        placements.push(candidate.placement);
        if (search(occupied | candidate.mask)) return true;
        placements.pop();
      }
      failedStates.add(occupied);
      return false;
    }

    // Mark the target occupied so it is never covered by a piece.
    if (!search(target.bit)) return undefined;
    // Callers may edit a solution without changing our reusable candidates.
    return placements.map((placement) => ({
      ...placement,
      origin: { ...placement.origin },
    }));
  };
}

/** Finds one legal solution for a target date, if the supplied pieces can solve it. */
export function findPuzzleSolution(
  board: BoardDefinition,
  pieces: PieceDefinition[],
  targetDate: number,
  requiredPieceCount: number,
): PiecePlacement[] | undefined {
  return createPuzzleSolver(board, pieces)(targetDate, requiredPieceCount);
}
