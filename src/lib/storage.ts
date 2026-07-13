import type { GameResult } from "@/types/game";
import { promises as fs } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const RESULTS_FILE = path.join(DATA_DIR, "results.json");

type ResultsStore = {
  results: GameResult[];
};

function hasPostgres(): boolean {
  return Boolean(
    process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.DATABASE_URL,
  );
}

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
  if (!hasPostgres()) {
    const store = await ensureStore();
    store.results.unshift(result);
    await writeStore(store);
    return result;
  }

  const { sql } = await import("@vercel/postgres");

  await sql`
    CREATE TABLE IF NOT EXISTS quiz_results (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      player_name TEXT NOT NULL,
      game_mode TEXT NOT NULL,
      score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      started_at TIMESTAMPTZ NOT NULL,
      completed_at TIMESTAMPTZ NOT NULL,
      payload JSONB NOT NULL
    );
  `;

  await sql`
    INSERT INTO quiz_results (
      id,
      player_name,
      game_mode,
      score,
      total,
      started_at,
      completed_at,
      payload
    )
    VALUES (
      ${result.id},
      ${result.playerName},
      ${result.gameMode},
      ${result.score},
      ${result.total},
      ${result.startedAt},
      ${result.completedAt},
      ${JSON.stringify(result)}
    )
    ON CONFLICT (id) DO NOTHING;
  `;

  return result;
}

export async function getAllGameResults(): Promise<GameResult[]> {
  if (!hasPostgres()) {
    const store = await ensureStore();
    return store.results;
  }

  const { sql } = await import("@vercel/postgres");

  await sql`
    CREATE TABLE IF NOT EXISTS quiz_results (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      player_name TEXT NOT NULL,
      game_mode TEXT NOT NULL,
      score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      started_at TIMESTAMPTZ NOT NULL,
      completed_at TIMESTAMPTZ NOT NULL,
      payload JSONB NOT NULL
    );
  `;

  const { rows } = await sql<{ payload: unknown }>`
    SELECT payload
    FROM quiz_results
    ORDER BY created_at DESC;
  `;

  return rows
    .map((row) => row.payload)
    .filter(Boolean)
    .map((payload) => payload as GameResult);
}

export async function getGameResultById(id: string): Promise<GameResult | null> {
  if (!hasPostgres()) {
    const store = await ensureStore();
    return store.results.find((result) => result.id === id) ?? null;
  }

  const { sql } = await import("@vercel/postgres");
  const { rows } = await sql<{ payload: unknown }>`
    SELECT payload
    FROM quiz_results
    WHERE id = ${id}
    LIMIT 1;
  `;

  const payload = rows[0]?.payload;
  return payload ? (payload as GameResult) : null;
}
