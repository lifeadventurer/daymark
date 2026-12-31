import { describe, expect, it } from "vitest";
import {
  createEmptyRecordStore,
  getLegacyPuzzleRecordKey,
  getPuzzleRecordKey,
  getSavedPuzzleRecord,
  loadRecordStore,
  loadSkyPreferences,
  RECORDS_STORAGE_KEY,
  saveRecordStore,
  saveSkyPreferences,
} from "./storage";

function createMemoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
}

describe("sky preferences", () => {
  it("starts on Auto and saves each choice independently", () => {
    const storage = createMemoryStorage();
    const auto = { season: "auto", phase: "auto" } as const;
    expect(loadSkyPreferences(storage)).toEqual(auto);
    for (const preferences of [
      { season: "summer", phase: "auto" },
      { season: "auto", phase: "night" },
      { season: "autumn", phase: "sunset" },
      auto,
    ] as const) {
      saveSkyPreferences(preferences, storage);
      expect(loadSkyPreferences(storage)).toEqual(preferences);
    }
    expect(storage.getItem(RECORDS_STORAGE_KEY)).toBeNull();
  });

  it("falls back to Auto only for invalid preferences", () => {
    const storage = createMemoryStorage();
    storage.setItem("daymark:sky:v1", '{"season":"toString","phase":"night"}');
    expect(loadSkyPreferences(storage)).toEqual({
      season: "auto",
      phase: "night",
    });
    storage.setItem("daymark:sky:v1", '{"season":"winter","phase":null}');
    expect(loadSkyPreferences(storage)).toEqual({
      season: "winter",
      phase: "auto",
    });
    storage.setItem("daymark:sky:v1", "bad JSON");
    expect(loadSkyPreferences(storage)).toEqual({
      season: "auto",
      phase: "auto",
    });
  });

  it("keeps working if the browser blocks storage", () => {
    const blocked = () => {
      throw new Error("Storage blocked");
    };
    const storage = { getItem: blocked, setItem: blocked };
    const auto = { season: "auto", phase: "auto" } as const;
    expect(loadSkyPreferences(storage)).toEqual(auto);
    expect(() => saveSkyPreferences(auto, storage)).not.toThrow();
  });
});

describe("puzzle record storage", () => {
  it("namespaces records by board, date, and difficulty", () => {
    expect(getPuzzleRecordKey("31-1", "2026-08-18", "hard")).toBe(
      "31-1:2026-08-18:hard",
    );
  });

  it("keeps the legacy date-and-difficulty key format available", () => {
    expect(getLegacyPuzzleRecordKey("2026-08-18", "hard")).toBe(
      "2026-08-18:hard",
    );
  });

  it("prefers a board-specific record over legacy records", () => {
    const records = createEmptyRecordStore();
    const boardSpecific = {
      placements: [],
      moveCount: 3,
      completed: false,
      completedAt: null,
    };
    records.puzzles["31-1:2026-08-18:hard"] = boardSpecific;
    records.puzzles["2026-08-18:hard"] = {
      ...boardSpecific,
      moveCount: 7,
    };

    expect(getSavedPuzzleRecord(records, "31-1", "2026-08-18", "hard")).toBe(
      boardSpecific,
    );
  });

  it("reads legacy records only for the original Sunday-start board", () => {
    const records = createEmptyRecordStore();
    const legacyRecord = {
      placements: [],
      moveCount: 7,
      completed: false,
      completedAt: null,
    };
    records.puzzles["2026-08-18:hard"] = legacyRecord;

    expect(getSavedPuzzleRecord(records, "31-0", "2026-08-18", "hard")).toBe(
      legacyRecord,
    );
    expect(
      getSavedPuzzleRecord(records, "31-1", "2026-08-18", "hard"),
    ).toBeUndefined();
  });

  it("supports the former date-only hard-puzzle record", () => {
    const records = createEmptyRecordStore();
    const legacyRecord = {
      placements: [],
      moveCount: 11,
      completed: true,
      completedAt: "2026-08-18T12:30:00.000Z",
    };
    records.puzzles["2026-08-18"] = legacyRecord;

    expect(getSavedPuzzleRecord(records, "31-0", "2026-08-18", "hard")).toBe(
      legacyRecord,
    );
    expect(
      getSavedPuzzleRecord(records, "31-0", "2026-08-18", "easy"),
    ).toBeUndefined();
  });

  it("round-trips one versioned record store", () => {
    const storage = createMemoryStorage();
    const records = createEmptyRecordStore();
    records.puzzles["2026-08-18"] = {
      placements: [
        { pieceId: "red", origin: { x: 2, y: 1 }, orientationIndex: 3 },
      ],
      moveCount: 14,
      completed: true,
      completedAt: "2026-08-18T12:30:00.000Z",
    };

    saveRecordStore(records, storage);

    expect(storage.getItem(RECORDS_STORAGE_KEY)).toBeTruthy();
    expect(loadRecordStore(storage)).toEqual(records);
  });

  it("falls back safely for malformed saved data", () => {
    const storage = createMemoryStorage();
    storage.setItem(RECORDS_STORAGE_KEY, "{not-json");

    expect(loadRecordStore(storage)).toEqual(createEmptyRecordStore());
  });
});
