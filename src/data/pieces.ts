import type { PieceDefinition } from "../engine/types";

// The signature and the collection use the same order: FLIP NTU VWXYZ.
export const pentominoIds = [
  "f",
  "l",
  "i",
  "p",
  "n",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
] as const;
export type PentominoId = (typeof pentominoIds)[number];

/** Canonical puzzle pieces. Visual colors are kept separate from IDs. */
export const pieceDefinitions: PieceDefinition[] = [
  {
    id: "p",
    cells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 0, y: 2 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "p4",
    // The P piece without its tail, used by isolated-corner date rules.
    cells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
    allowRotation: false,
    allowReflection: false,
  },
  {
    id: "p1",
    // The removed P tail becomes an independently placeable single block.
    cells: [{ x: 0, y: 0 }],
    allowRotation: false,
    allowReflection: false,
  },
  {
    id: "o4",
    // O tetromino: XX / XX
    cells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
    allowRotation: false,
    allowReflection: false,
  },
  {
    id: "i4",
    // I tetromino: XXXX
    cells: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
      { x: 0, y: 3 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "t4",
    // T tetromino: XXX / .X.
    cells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 1, y: 1 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "l4",
    // L tetromino: X. / X. / XX
    cells: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "s4",
    // S tetromino: .XX / XX.
    cells: [
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "l",
    cells: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
      { x: 0, y: 3 },
      { x: 1, y: 3 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "y",
    cells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 0 },
      { x: 1, y: 1 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "n",
    cells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "u",
    cells: [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "v",
    // V pentomino: X.. / X.. / XXX
    cells: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "z",
    // Z pentomino: XX. / .X. / .XX
    cells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "f",
    // F pentomino: .XX / XX. / .X.
    cells: [
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "i",
    // I pentomino: XXXXX
    cells: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
      { x: 0, y: 3 },
      { x: 0, y: 4 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "t",
    // T pentomino: XXX / .X. / .X.
    cells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "w",
    // W pentomino: X.. / XX. / .XX
    cells: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
  {
    id: "x",
    // X pentomino: .X. / XXX / .X.
    cells: [
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 2 },
    ],
    allowRotation: true,
    allowReflection: true,
  },
];

export const pieceLabels: Record<string, string> = {
  p: "P pentomino",
  p4: "Short P tetromino",
  p1: "Single block",
  o4: "O tetromino",
  i4: "I tetromino",
  t4: "T tetromino",
  l4: "L tetromino",
  s4: "S tetromino",
  l: "L pentomino",
  y: "Y pentomino",
  n: "N pentomino",
  u: "U pentomino",
  v: "V pentomino",
  z: "Z pentomino",
  f: "F pentomino",
  i: "I pentomino",
  t: "T pentomino",
  w: "W pentomino",
  x: "X pentomino",
};

export const pieceColors: Record<string, string> = {
  // Pentomino palette.
  p: "#ca7165",
  l: "#6285ae",
  y: "#79a17a",
  n: "#d68a48",
  u: "#9579a8",
  v: "#505957",
  z: "#ab9476",
  f: "#59a69c",
  i: "#39798b",
  t: "#b4a14c",
  w: "#be8190",
  x: "#6a6ba5",
  // Tetromino palette. These colors intentionally differ from the
  // pentomino colors, including for the visually identical p4 and o4 shapes.
  p4: "#b35e82",
  o4: "#856fc0",
  i4: "#439eae",
  t4: "#c89242",
  l4: "#448c69",
  s4: "#d781a1",
  // Single-cell split piece.
  p1: "#e7b24d",
};

export const legacyPieceIdAliases: Record<string, string> = {
  red: "p",
  blue: "l",
  green: "y",
  orange: "n",
  purple: "u",
  black: "v",
  white: "z",
  cyan: "f",
  teal: "i",
  yellow: "t",
  pink: "w",
  navy: "x",
};
