import { useState } from "react";
import { useOutletContext } from "react-router";
import { recordChoice, type QuizDraft } from "../drafts";

// Owned by the signed-in shell so leaving a quiz doesn't discard unchecked
// answers. Signing out or closing the page releases the drafts.
export function useQuizDrafts() {
  const [drafts, setDrafts] = useState<Record<string, QuizDraft>>({});

  function remember(attempt: string, question: string, option?: string) {
    setDrafts(all => ({ ...all, [attempt]: recordChoice(all[attempt], question, option) }));
  }

  function discard(attempt: string) {
    setDrafts(all => {
      const next = { ...all };
      delete next[attempt];
      return next;
    });
  }

  return { drafts, remember, discard };
}

export function useQuizDraft(attempt: string) {
  const { quizzes } = useOutletContext<{ quizzes: ReturnType<typeof useQuizDrafts> }>();
  return {
    draft: quizzes.drafts[attempt],
    remember: (question: string, option?: string) => quizzes.remember(attempt, question, option),
    discard: () => quizzes.discard(attempt),
  };
}
