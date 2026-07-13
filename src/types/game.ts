export type GameMode = "flag" | "capital" | "trivia";

export type BaseQuestion = {
  id: string;
  correctAnswer: string;
  options: string[];
};

export type FlagQuestion = BaseQuestion & {
  flagCode: string;
};

export type CapitalQuestion = BaseQuestion & {
  country: string;
};

export type TriviaQuestion = BaseQuestion & {
  question: string;
};

export type Question = FlagQuestion | CapitalQuestion | TriviaQuestion;

export type AnswerRecord = {
  questionId: string;
  questionText: string;
  correctAnswer: string;
  userAnswer: string | null;
  isCorrect: boolean;
  timedOut: boolean;
  timeSpentMs: number;
};

export type GameResult = {
  id: string;
  playerName: string;
  gameMode: GameMode;
  score: number;
  total: number;
  startedAt: string;
  completedAt: string;
  answers: AnswerRecord[];
};

export type ActiveGameSession = {
  mode: GameMode;
  playerName: string;
  questions: Question[];
  startedAt: string;
};
