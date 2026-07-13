import type {
  CapitalQuestion,
  FlagQuestion,
  GameMode,
  Question,
  TriviaQuestion,
} from "@/types/game";
import {
  capitalQuestions,
  flagQuestions,
  triviaQuestions,
} from "@/data/questions";

const QUESTIONS_PER_GAME = 10;

export function getQuestionPool(mode: GameMode): Question[] {
  switch (mode) {
    case "flag":
      return flagQuestions;
    case "capital":
      return capitalQuestions;
    case "trivia":
      return triviaQuestions;
  }
}

export function pickRandomQuestions(mode: GameMode, count = QUESTIONS_PER_GAME): Question[] {
  const pool = [...getQuestionPool(mode)];
  const selected: Question[] = [];

  while (selected.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length);
    selected.push(pool.splice(index, 1)[0]);
  }

  return selected;
}

export function getQuestionText(question: Question, mode: GameMode): string {
  switch (mode) {
    case "flag":
      return "Which country is this flag?";
    case "capital":
      return `What is the capital of ${(question as CapitalQuestion).country}?`;
    case "trivia":
      return (question as TriviaQuestion).question;
  }
}

export function getGameModeLabel(mode: GameMode): string {
  switch (mode) {
    case "flag":
      return "Guess the Flag";
    case "capital":
      return "Guess the Capital";
    case "trivia":
      return "Random Trivia";
  }
}

export function isValidGameMode(mode: string): mode is GameMode {
  return mode === "flag" || mode === "capital" || mode === "trivia";
}

export { QUESTIONS_PER_GAME };
