"use client";

import { useEffect, useRef, useState } from "react";

type TimerBarProps = {
  seconds: number;
  onTimeout: () => void;
  resetKey: string | number;
  paused?: boolean;
};

type SfxType = "tick" | "timeout" | "correct" | "wrong";

function createSfx() {
  let audio: AudioContext | null = null;

  const ensure = () => {
    if (audio) {
      return audio;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) {
      return null;
    }
    audio = new Ctx();
    return audio;
  };

  const beep = (frequency: number, durationMs: number, gainValue: number, type: OscillatorType = "sine") => {
    const ctx = ensure();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  };

  const play = (type: SfxType) => {
    try {
      // Some browsers require a user gesture to start audio.
      void ensure()?.resume?.();
    } catch {
      // ignore
    }

    switch (type) {
      case "tick":
        beep(880, 55, 0.025, "square");
        break;
      case "timeout":
        beep(180, 180, 0.04, "sawtooth");
        beep(140, 180, 0.035, "sawtooth");
        break;
      case "correct":
        beep(660, 90, 0.03, "sine");
        beep(880, 110, 0.03, "sine");
        break;
      case "wrong":
        beep(220, 140, 0.03, "triangle");
        beep(190, 160, 0.03, "triangle");
        break;
    }
  };

  return { play };
}

export function TimerBar({ seconds, onTimeout, resetKey, paused = false }: TimerBarProps) {
  const [remaining, setRemaining] = useState(seconds);
  const timedOutRef = useRef(false);
  const onTimeoutRef = useRef(onTimeout);
  const sfxRef = useRef<ReturnType<typeof createSfx> | null>(null);
  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    setRemaining(seconds);
    timedOutRef.current = false;
    lastTickRef.current = null;
  }, [resetKey, seconds]);

  useEffect(() => {
    sfxRef.current = createSfx();

    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ type: SfxType }>).detail;
      if (!detail?.type) {
        return;
      }
      sfxRef.current?.play(detail.type);
    };

    window.addEventListener("quiz:sfx", handler as EventListener);
    return () => window.removeEventListener("quiz:sfx", handler as EventListener);
  }, []);

  useEffect(() => {
    if (paused) {
      return;
    }
    if (remaining <= 3 && remaining > 0 && lastTickRef.current !== remaining) {
      lastTickRef.current = remaining;
      sfxRef.current?.play("tick");
    }
  }, [paused, remaining]);

  useEffect(() => {
    if (paused) {
      return;
    }

    const interval = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          if (!timedOutRef.current) {
            timedOutRef.current = true;
            sfxRef.current?.play("timeout");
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
        <span className={urgent ? "text-red-400 motion-safe:animate-wiggle-soft" : "text-amber-300"}>
          {remaining}s
        </span>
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
