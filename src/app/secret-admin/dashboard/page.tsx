"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageShell, PrimaryButton, SecondaryButton } from "@/components/ui";
import { getGameModeLabel } from "@/lib/game";
import type { GameResult } from "@/types/game";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [results, setResults] = useState<GameResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadResults = async () => {
    try {
      const verify = await fetch("/api/admin/verify");
      const verifyData = (await verify.json()) as { authenticated: boolean };
      if (!verifyData.authenticated) {
        router.replace("/secret-admin");
        return;
      }

      const response = await fetch("/api/admin/results");
      if (!response.ok) {
        setError("Could not load results.");
        return;
      }

      const data = (await response.json()) as { results: GameResult[] };
      setResults(data.results);
      setError("");
    } catch {
      setError("Failed to reach the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadResults();
  }, [router]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/secret-admin");
  };

  if (loading) {
    return (
      <PageShell title="Admin Dashboard" subtitle="Loading saved game sessions...">
        <p className="text-center text-slate-300">Please wait...</p>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Admin Dashboard"
      subtitle="All player results saved on this server (newest first)"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-300">{results.length} saved session(s)</p>
        <div className="flex gap-3">
          <SecondaryButton onClick={() => void loadResults()}>Refresh</SecondaryButton>
          <PrimaryButton onClick={() => void logout()}>Logout</PrimaryButton>
        </div>
      </div>

      {error && <p className="mb-4 text-red-300">{error}</p>}

      {results.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-slate-300">
          No games played yet. Send your friends to the home page!
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((result) => {
            const expanded = expandedId === result.id;
            return (
              <div
                key={result.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : result.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 text-left"
                >
                  <div>
                    <p className="text-lg font-bold text-white">{result.playerName}</p>
                    <p className="text-sm text-slate-400">
                      {getGameModeLabel(result.gameMode)} •{" "}
                      {new Date(result.completedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-amber-300">
                      {result.score}/{result.total}
                    </p>
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      {expanded ? "Hide details" : "Show details"}
                    </p>
                  </div>
                </button>

                {expanded && (
                  <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                    {result.answers.map((answer, index) => (
                      <div
                        key={`${result.id}-${answer.questionId}-${index}`}
                        className="rounded-xl bg-slate-900/50 p-4 text-sm"
                      >
                        <p className="font-semibold text-white">
                          Q{index + 1}. {answer.questionText}
                        </p>
                        <p className="mt-1 text-slate-300">
                          Answered: {answer.userAnswer ?? "— (timeout)"}
                        </p>
                        <p className="text-slate-300">Correct: {answer.correctAnswer}</p>
                        <p className="mt-1 text-slate-400">
                          Result:{" "}
                          {answer.timedOut
                            ? "Skipped (timeout)"
                            : answer.isCorrect
                              ? "Correct"
                              : "Wrong"}{" "}
                          • {(answer.timeSpentMs / 1000).toFixed(1)}s
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}
