import { NextResponse } from "next/server";
import type { GameResult } from "@/types/game";
import { saveGameResult } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GameResult;

    if (
      !body?.id ||
      !body?.gameMode ||
      !body?.playerName ||
      !Array.isArray(body?.answers) ||
      typeof body.score !== "number"
    ) {
      return NextResponse.json({ error: "Invalid game result payload" }, { status: 400 });
    }

    const saved = await saveGameResult(body);
    return NextResponse.json({ ok: true, result: saved });
  } catch {
    return NextResponse.json({ error: "Failed to save result" }, { status: 500 });
  }
}
