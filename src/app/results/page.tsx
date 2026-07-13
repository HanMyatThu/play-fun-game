"use client";

import { useEffect, useState } from "react";
import { PageShell, PrimaryButton, SecondaryButton } from "@/components/ui";
import { getGameModeLabel } from "@/lib/game";
import { RESULTS_STORAGE_KEY } from "@/components/GameBoard";
import type { GameResult } from "@/types/game";

export default function ResultsPage() {
  const [result, setResult] = useState<GameResult | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(RESULTS_STORAGE_KEY);
    if (!raw) {
      return;
    }
    try {
      setResult(JSON.parse(raw) as GameResult);
      sessionStorage.removeItem(RESULTS_STORAGE_KEY);
    } catch {
      setResult(null);
    }
  }, []);

  if (!result) {
    return (
      <PageShell title="No results yet">
        <p className="mb-6 text-center text-slate-300">
          Finish a game first, then your score will show up here once.
        </p>
        <div className="text-center">
          <PrimaryButton onClick={() => (window.location.href = "/")}>Back to menu</PrimaryButton>
        </div>
      </PageShell>
    );
  }

  const percentage = Math.round((result.score / result.total) * 100);
  const skipped = result.answers.filter((answer) => answer.timedOut).length;
  const wrong = result.answers.filter((answer) => !answer.isCorrect && !answer.timedOut).length;

  return (
    <PageShell title="Your Results" subtitle={`${getGameModeLabel(result.gameMode)} • ${result.playerName}`}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="grid gap-4 sm:grid-cols-4">
          <StatCard label="Score" value={`${result.score}/${result.total}`} highlight />
          <StatCard label="Accuracy" value={`${percentage}%`} />
          <StatCard label="Wrong" value={`${wrong}`} />
          <StatCard label="Skipped" value={`${skipped}`} />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <h2 className="mb-4 text-xl font-bold">Question breakdown</h2>
          <div className="space-y-4">
            {result.answers.map((answer, index) => (
              <div
                key={`${answer.questionId}-${index}`}
                className="rounded-2xl border border-white/10 bg-slate-900/50 p-4"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-white">
                    Q{index + 1}. {answer.questionText}
                  </span>
                  <StatusBadge
                    label={
                      answer.timedOut
                        ? "Skipped (timeout)"
                        : answer.isCorrect
                          ? "Correct"
                          : "Wrong"
                    }
                    tone={answer.timedOut ? "neutral" : answer.isCorrect ? "good" : "bad"}
                  />
                </div>
                <p className="text-sm text-slate-300">
                  Your answer:{" "}
                  <span className="text-white">{answer.userAnswer ?? "— (no answer)"}</span>
                </p>
                {!answer.isCorrect && (
                  <p className="text-sm text-emerald-300">
                    Correct answer: {answer.correctAnswer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <PrimaryButton onClick={() => (window.location.href = `/play/${result.gameMode}?name=${encodeURIComponent(result.playerName)}`)}>
            Play again
          </PrimaryButton>
          <SecondaryButton href="/">Back to main menu</SecondaryButton>
        </div>
      </div>
    </PageShell>
  );
}

function StatCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 text-center ${
        highlight
          ? "border-amber-300/40 bg-amber-400/10"
          : "border-white/10 bg-white/5"
      }`}
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-white">{value}</p>
    </div>
  );
}

function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: "good" | "bad" | "neutral";
}) {
  const styles = {
    good: "bg-emerald-500/20 text-emerald-200",
    bad: "bg-red-500/20 text-red-200",
    neutral: "bg-slate-500/20 text-slate-200",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${styles[tone]}`}>
      {label}
    </span>
  );
}
