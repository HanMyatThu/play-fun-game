"use client";

import { Suspense, use, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { GameBoard } from "@/components/GameBoard";
import { PageShell, SecondaryButton } from "@/components/ui";
import { isValidGameMode, pickRandomQuestions } from "@/lib/game";

type PlayPageProps = {
  params: Promise<{ mode: string }>;
};

export default function PlayPage(props: PlayPageProps) {
  return (
    <Suspense
      fallback={
        <PageShell title="Loading game..." subtitle="Shuffling questions">
          <p className="text-center text-slate-300">Get ready...</p>
        </PageShell>
      }
    >
      <PlayPageContent {...props} />
    </Suspense>
  );
}

function PlayPageContent({ params }: PlayPageProps) {
  const { mode } = use(params);
  const searchParams = useSearchParams();
  const playerName = searchParams.get("name")?.trim() || "Guest";

  const session = useMemo(() => {
    if (!isValidGameMode(mode)) {
      return null;
    }
    return {
      mode,
      playerName,
      questions: pickRandomQuestions(mode),
      startedAt: new Date().toISOString(),
    };
  }, [mode, playerName]);

  if (!session) {
    return (
      <PageShell title="Unknown game mode">
        <div className="text-center">
          <SecondaryButton href="/">Back to menu</SecondaryButton>
        </div>
      </PageShell>
    );
  }

  return (
    <GameBoard
      mode={session.mode}
      playerName={session.playerName}
      questions={session.questions}
      startedAt={session.startedAt}
    />
  );
}
