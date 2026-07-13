import { promises as fs } from "fs";
import path from "path";
import type { GameResult } from "@/types/game";

const DATA_DIR = path.join(process.cwd(), "data");
const RESULTS_FILE = path.join(DATA_DIR, "results.json");

type ResultsStore = {
  results: GameResult[];
};

async function ensureStore(): Promise<ResultsStore> {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    const raw = await fs.readFile(RESULTS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as ResultsStore;
    if (!Array.isArray(parsed.results)) {
      return { results: [] };
    }
    return parsed;
  } catch {
    const empty: ResultsStore = { results: [] };
    await fs.writeFile(RESULTS_FILE, JSON.stringify(empty, null, 2), "utf-8");
    return empty;
  }
}

async function writeStore(store: ResultsStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(RESULTS_FILE, JSON.stringify(store, null, 2), "utf-8");
}

export async function saveGameResult(result: GameResult): Promise<GameResult> {
  const store = await ensureStore();
  store.results.unshift(result);
  await writeStore(store);
  return result;
}

export async function getAllGameResults(): Promise<GameResult[]> {
  const store = await ensureStore();
  return store.results;
}

export async function getGameResultById(id: string): Promise<GameResult | null> {
  const store = await ensureStore();
  return store.results.find((result) => result.id === id) ?? null;
}
