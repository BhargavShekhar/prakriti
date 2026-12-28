import { useEffect, useRef } from "react";
import { Celebration } from "../../../components/brand";
import { Link } from "react-router";

import { RiCheckLine } from "@remixicon/react";
import { buttonVariants } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";

import type { Attempt } from "../types";

export function ResultView({ attempt }: { attempt: Attempt }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="quiz-results">
      <Card className="quiz-score">
        <CardHeader className="items-center text-center">
          <Celebration />
          <h2 ref={title} tabIndex={-1} className="guide-title outline-none">
            {attempt.pack.name} quiz completed
          </h2>
          <CardTitle className="text-4xl">
            {attempt.score} / {attempt.maxScore}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {attempt.answeredCount} of {attempt.totalQuestions} questions answered
          </p>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Link to="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        </CardContent>
      </Card>

      {attempt.questions.map((q, i) => {
        const a = q.answer;
        const skipped = !a || a.selectedOptionId === null;

        return (
          <Card key={q.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <CardTitle className="min-w-0 grow basis-52 text-lg leading-snug">
                  {i + 1}. {q.text}
                </CardTitle>
                {skipped ? (
                  <strong>Not answered · 0</strong>
                ) : (
                  <strong className={a.isCorrect ? "text-primary" : "text-destructive"}>
                    {a.isCorrect ? `+${a.pointsAwarded}` : "0"}
                  </strong>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-2">
              {q.options.map((o) => {
                const isCorrect = o.id === a?.correctOptionId;
                const isSelected = o.id === a?.selectedOptionId;
                const cls = isCorrect
                  ? "border-green-600 bg-green-600/10"
                  : isSelected
                    ? "border-destructive bg-destructive/10"
                    : "text-muted-foreground";

                return (
                  <div key={o.id} className={`rounded-lg p-3 text-base ${cls}`}>
                    {o.text}
                    {isCorrect && (
                      <span className="ml-2 inline-flex items-center text-sm font-bold">
                        <RiCheckLine size={16} /> Correct answer
                      </span>
                    )}
                    {isSelected && !isCorrect && (
                      <span className="ml-2 text-xs font-medium">Your answer</span>
                    )}
                  </div>
                );
              })}

              {a?.explanation && <p className="mt-1 text-base text-muted-foreground">{a.explanation}</p>}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
