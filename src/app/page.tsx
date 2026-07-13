"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageShell, PrimaryButton } from "@/components/ui";
import type { GameMode } from "@/types/game";

const PLAYER_NAME_KEY = "quiz_player_name";

const games: {
  mode: GameMode;
  title: string;
  description: string;
  emoji: string;
  accent: string;
}[] = [
  {
    mode: "flag",
    title: "Guess the Flag",
    description: "See a country flag and pick the right nation.",
    emoji: "🏳️",
    accent: "hover:border-sky-400/40",
  },
  {
    mode: "capital",
    title: "Guess the Capital",
    description: "We show a country. You name its capital city.",
    emoji: "🏛️",
    accent: "hover:border-emerald-400/40",
  },
  {
    mode: "trivia",
    title: "Random Trivia",
    description: "Easy fun facts. No pressure, just vibes.",
    emoji: "🧠",
    accent: "hover:border-fuchsia-400/40",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState("");

  useEffect(() => {
    setPlayerName(localStorage.getItem(PLAYER_NAME_KEY) ?? "");
  }, []);

  const trimmedName = useMemo(() => playerName.trim(), [playerName]);

  const startGame = (mode: GameMode) => {
    const name = trimmedName || `Guest-${Math.floor(Math.random() * 9000 + 1000)}`;
    localStorage.setItem(PLAYER_NAME_KEY, name);
    router.push(`/play/${mode}?name=${encodeURIComponent(name)}`);
  };

  return (
    <PageShell
      title="Friends Quiz Night"
      subtitle="Pick a game mode. You get 10 random questions and 10 seconds per answer."
    >
      <div className="mx-auto mb-8 max-w-xl rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
        <label htmlFor="player-name" className="mb-2 block text-sm font-semibold text-slate-300">
          Your name (optional)
        </label>
        <input
          id="player-name"
          value={playerName}
          onChange={(event) => setPlayerName(event.target.value)}
          placeholder="Leave blank for a random guest name"
          className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none ring-amber-400 placeholder:text-slate-500 focus:ring-2"
        />
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {games.map((game) => (
          <button
            key={game.mode}
            type="button"
            onClick={() => startGame(game.mode)}
            className={`group rounded-2xl border border-white/10 bg-white/5 p-6 text-left shadow-lg backdrop-blur transition hover:-translate-y-1 hover:bg-white/10 ${game.accent}`}
          >
            <div className="mb-4 text-4xl">{game.emoji}</div>
            <h2 className="mb-2 text-xl font-bold text-white">{game.title}</h2>
            <p className="text-sm text-slate-300">{game.description}</p>
            <p className="mt-4 text-sm font-semibold text-amber-300 group-hover:text-amber-200">
              Play 10 random questions →
            </p>
          </button>
        ))}
      </div>

      <div className="mt-8 text-center">
        <PrimaryButton onClick={() => startGame("flag")}>Quick Start: Flag Game</PrimaryButton>
      </div>
    </PageShell>
  );
}
