export interface GridPoint {
  x: number;
  y: number;
}

export interface PieceDefinition {
  id: string;
  cells: GridPoint[];
  allowRotation: boolean;
  allowReflection: boolean;
  enabled?: boolean;
}

export interface BoardCell extends GridPoint {
  date?: number;
  playable?: boolean;
}

export interface BoardDefinition {
  id: string;
  cells: BoardCell[];
}

export interface PiecePlacement {
  pieceId: string;
  orientation: number;
  origin: GridPoint;
}

export interface RenderedPiece {
  piece: PieceDefinition;
  placement: PiecePlacement;
  color: string;
}

export type Orientation = GridPoint[];
