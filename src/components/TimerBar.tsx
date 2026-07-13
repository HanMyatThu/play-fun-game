"use client";

import { useEffect, useRef, useState } from "react";

type TimerBarProps = {
  seconds: number;
  onTimeout: () => void;
  resetKey: string | number;
  paused?: boolean;
};

export function TimerBar({ seconds, onTimeout, resetKey, paused = false }: TimerBarProps) {
  const [remaining, setRemaining] = useState(seconds);
  const timedOutRef = useRef(false);
  const onTimeoutRef = useRef(onTimeout);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    setRemaining(seconds);
    timedOutRef.current = false;
  }, [resetKey, seconds]);

  useEffect(() => {
    if (paused) {
      return;
    }

    const interval = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          if (!timedOutRef.current) {
            timedOutRef.current = true;
            onTimeoutRef.current();
          }
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [resetKey, paused]);

  const percent = (remaining / seconds) * 100;
  const urgent = remaining <= 3;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm font-semibold">
        <span className="text-slate-300">Time left</span>
        <span className={urgent ? "text-red-400" : "text-amber-300"}>{remaining}s</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${
            urgent ? "bg-red-500" : "bg-amber-400"
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function useQuestionTimer(seconds: number) {
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const resetTimer = () => setStartedAt(Date.now());

  const getElapsedMs = () => Date.now() - startedAt;

  return { resetTimer, getElapsedMs, timerKey: startedAt, seconds };
}
