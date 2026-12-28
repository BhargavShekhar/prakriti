import type { Attempt, AttemptQuestion, MyAttempt } from "./types";

export type QuizDraft = {
  current: string;
  picks: Record<string, string>;
};

export function uncheckedPick(question: AttemptQuestion, draft?: QuizDraft) {
  const pick = draft?.picks[question.id];
  return !question.answer && question.options.some(option => option.id === pick) ? pick : undefined;
}

export function questionIndex(questions: AttemptQuestion[], page: string | null, draft?: QuizDraft) {
  const requested = Number(page) - 1;
  if (Number.isInteger(requested) && requested >= 0 && requested < questions.length) return requested;
  const last = questions.findIndex(q => q.id === draft?.current && !q.answer);
  if (last >= 0) return last;
  const next = questions.findIndex(q => !q.answer);
  return next < 0 ? questions.length - 1 : next;
}

export function recordChoice(previous: QuizDraft | undefined, questionId: string, optionId?: string): QuizDraft {
  const picks = previous?.picks ?? {};
  return { current: questionId, picks: optionId === undefined ? picks : { ...picks, [questionId]: optionId } };
}

export function resumeFirst<T extends Attempt["pack"]>(packs: T[], attempts: Map<string, MyAttempt>) {
  const active = (pack: T) => Number(attempts.get(pack.slug)?.status === "IN_PROGRESS");
  return [...packs].sort((a, b) => active(b) - active(a));
}
