"use client";

import Image from "next/image";
import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TimerBar, useQuestionTimer } from "@/components/TimerBar";
import { PageShell, PrimaryButton, SecondaryButton } from "@/components/ui";
import {
  getGameModeLabel,
  getQuestionText,
  QUESTIONS_PER_GAME,
} from "@/lib/game";
import type {
  AnswerRecord,
  FlagQuestion,
  GameMode,
  GameResult,
  Question,
} from "@/types/game";

const RESULTS_STORAGE_KEY = "quiz_last_result";
const SECONDS_PER_QUESTION = 8;

type GameBoardProps = {
  mode: GameMode;
  playerName: string;
  questions: Question[];
  startedAt: string;
};

function shuffleOptions(options: string[]): string[] {
  const copy = [...options];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function GameBoard({ mode, playerName, questions, startedAt }: GameBoardProps) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const finishingRef = useRef(false);

  const { resetTimer, getElapsedMs, timerKey, seconds } = useQuestionTimer(SECONDS_PER_QUESTION);
  const currentQuestion = questions[index];

  const shuffledOptions = useMemo(
    () => shuffleOptions(currentQuestion?.options ?? []),
    [currentQuestion],
  );

  const finishGame = useCallback(
    async (finalAnswers: AnswerRecord[]) => {
      if (finishingRef.current) {
        return;
      }
      finishingRef.current = true;

      const score = finalAnswers.filter((answer) => answer.isCorrect).length;
      const result: GameResult = {
        id: crypto.randomUUID(),
        playerName,
        gameMode: mode,
        score,
        total: QUESTIONS_PER_GAME,
        startedAt,
        completedAt: new Date().toISOString(),
        answers: finalAnswers,
      };

      sessionStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(result));

      try {
        await fetch("/api/results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(result),
        });
      } catch {
        // Offline save is fine; admin may miss this run.
      }

      router.push("/results");
    },
    [mode, playerName, router, startedAt],
  );

  const recordAnswer = useCallback(
    (userAnswer: string | null, timedOut: boolean) => {
      if (!currentQuestion || locked) {
        return;
      }

      setLocked(true);
      const isCorrect = !timedOut && userAnswer === currentQuestion.correctAnswer;
      try {
        if (timedOut) {
          window.dispatchEvent(new CustomEvent("quiz:sfx", { detail: { type: "timeout" } }));
        } else {
          window.dispatchEvent(
            new CustomEvent("quiz:sfx", {
              detail: { type: isCorrect ? "correct" : "wrong" },
            }),
          );
        }
      } catch {
        // no-op (older browsers / locked down environments)
      }
      const record: AnswerRecord = {
        questionId: currentQuestion.id,
        questionText: getQuestionText(currentQuestion, mode),
        correctAnswer: currentQuestion.correctAnswer,
        userAnswer,
        isCorrect,
        timedOut,
        timeSpentMs: getElapsedMs(),
      };

      const nextAnswers = [...answers, record];
      setAnswers(nextAnswers);

      window.setTimeout(() => {
        if (index + 1 >= questions.length) {
          void finishGame(nextAnswers);
          return;
        }

        setIndex((value) => value + 1);
        setSelected(null);
        setLocked(false);
        resetTimer();
      }, timedOut ? 300 : 500);
    },
    [
      answers,
      currentQuestion,
      finishGame,
      getElapsedMs,
      index,
      locked,
      mode,
      questions.length,
      resetTimer,
    ],
  );

  const handleTimeout = useCallback(() => {
    recordAnswer(null, true);
  }, [recordAnswer]);

  const handleSelect = (option: string) => {
    if (locked) {
      return;
    }
    setSelected(option);
    recordAnswer(option, false);
  };

  if (!currentQuestion) {
    return null;
  }

  const flagQuestion = mode === "flag" ? (currentQuestion as FlagQuestion) : null;

  return (
    <PageShell title={getGameModeLabel(mode)} subtitle={`Question ${index + 1} of ${questions.length}`}>
      <div className="mx-auto max-w-2xl space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur motion-safe:animate-fade-in">
        <TimerBar
          seconds={seconds}
          resetKey={`${timerKey}-${currentQuestion.id}`}
          onTimeout={handleTimeout}
          paused={locked}
        />

        <div className="rounded-2xl bg-slate-900/60 p-6 text-center motion-safe:animate-pop-in">
          <p className="text-lg font-semibold text-white">
            {getQuestionText(currentQuestion, mode)}
          </p>

          {flagQuestion && (
            <div className="mt-5 flex justify-center">
              <div className="overflow-hidden rounded-xl border border-white/10 shadow-lg motion-safe:animate-float-soft">
                <Image
                  src={`https://flagcdn.com/w320/${flagQuestion.flagCode}.png`}
                  alt="Country flag"
                  width={320}
                  height={213}
                  className="h-auto w-64 object-cover"
                  unoptimized
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {shuffledOptions.map((option) => {
            const isChosen = selected === option;
            const showCorrect = locked && option === currentQuestion.correctAnswer;
            const showWrong = locked && isChosen && option !== currentQuestion.correctAnswer;

            return (
              <button
                key={option}
                type="button"
                disabled={locked}
                onClick={() => handleSelect(option)}
                className={`rounded-xl border px-4 py-4 text-left font-semibold transition motion-safe:hover:-translate-y-0.5 active:translate-y-0 ${
                  showCorrect
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                    : showWrong
                      ? "border-red-400 bg-red-500/20 text-red-100"
                      : isChosen
                        ? "border-amber-300 bg-amber-400/20 text-amber-100"
                        : "border-white/10 bg-white/5 text-white hover:bg-white/10"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-sm text-slate-400">
          <span>Player: {playerName}</span>
          <span>{SECONDS_PER_QUESTION} seconds per question</span>
        </div>
      </div>
    </PageShell>
  );
}

export { RESULTS_STORAGE_KEY };
