import { useEffect, useRef, useState } from "react";
import { RiCheckLine, RiArrowDownSLine, RiPencilLine, RiCloseLine } from "@remixicon/react";
import { useSearchParams } from "react-router";

import { Alert, AlertDescription } from "../../../components/ui/alert";
import { HabitatArt } from "../../../components/field-art";
import "./quiz.css";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "../../../components/ui/card";

import { useFinishAttempt, useSubmitAnswer } from "../hooks/use-attempt";
import { useQuizDraft } from "../hooks/use-quiz-drafts";
import { questionIndex, uncheckedPick } from "../drafts";
import type { Attempt } from "../types";

export function QuizView({ attempt }: { attempt: Attempt }) {
  const { draft, remember, discard } = useQuizDraft(attempt.id);
  const [expanded, setExpanded] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const submit = useSubmitAnswer(attempt.id);
  const finish = useFinishAttempt(attempt.id, discard);

  const { questions } = attempt;
  const total = questions.length;

  const index = questionIndex(questions, searchParams.get("q"), draft);
  const firstUnanswered = questions.findIndex((q) => !q.answer);
  const previous = useRef(index);
  useEffect(() => {
    if (previous.current === index) return;
    previous.current = index;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  useEffect(() => {
    if (submit.isSuccess) {
      feedback.current?.focus({ preventScroll: true });
      feedback.current?.scrollIntoView({ block: "nearest" });
    }
  }, [submit.isSuccess]);

  if (!total) return <p>This quiz has no questions yet.</p>;
  const question = questions[index]!;
  const pick = uncheckedPick(question, draft);
  const answer = question.answer;
  const unansweredCount = total - attempt.answeredCount;
  const isLast = index === total - 1;
  const longQuiz = total > 5;
  const busy = submit.isPending || finish.isPending;

  const goTo = (i: number) => {
    remember(questions[i].id);
    setExpanded(false);
    submit.reset();
    if (i === index) heading.current?.focus();
    setSearchParams({ q: String(i + 1) }, { replace: true });
  };

  const handleFinish = () => {
    if (
      unansweredCount > 0 &&
      !window.confirm(
        `${unansweredCount} ${unansweredCount === 1 ? "question is" : "questions are"} still unchecked. Unchecked answers earn no points. Finish this quiz anyway?`,
      )
    ) {
      return;
    }
    finish.mutate();
  };

  const optionClass = (optionId: string) => {
    const base =
      "flex items-center gap-3 w-full rounded-lg border-2 p-2 sm:p-3 text-left text-base transition";
    if (!answer && pick === optionId) return base + " border-primary bg-secondary font-bold";
    if (!answer) return `${base} border-input bg-card hover:bg-muted disabled:opacity-60`;
    if (optionId === answer.correctOptionId) return `${base} border-green-600 bg-green-600/10`;
    if (optionId === answer.selectedOptionId) return `${base} border-destructive bg-destructive/10`;
    return `${base} text-muted-foreground`;
  };

  return (
    <div className="quiz">
      <header className="quiz-progress">
        <div className="quiz-pack">
          <HabitatArt slug={attempt.pack.slug} />
          <h1>{attempt.pack.name} quiz</h1>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
          <span>
            Question {index + 1} of {total}
          </span>
          <span>Score: {attempt.score}</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Answers checked"
          aria-valuenow={attempt.answeredCount}
          aria-valuemax={total}
        >
          <div
            className="h-full origin-left bg-primary transition-transform duration-500"
            style={{ transform: "scaleX(" + attempt.answeredCount / total + ")" }}
          />
        </div>
        <div>
          {longQuiz && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                size="sm"
                variant="outline"
                aria-expanded={expanded}
                aria-controls="quiz-jump"
                onClick={() => setExpanded(!expanded)}
              >
                Jump to question <RiArrowDownSLine aria-hidden className={expanded ? "rotate-180" : ""} />
              </Button>
              <span className="text-sm text-muted-foreground">
                {unansweredCount ? `${unansweredCount} unchecked` : "All checked"}
              </span>
            </div>
          )}
          <nav
            id="quiz-jump"
            aria-label="Quiz questions"
            hidden={longQuiz && !expanded}
            className={longQuiz ? "mt-3" : ""}
          >
            <div className="flex flex-wrap gap-2">
              {questions.map((q, i) => {
                const pending = uncheckedPick(q, draft);
                const state = q.answer ? "checked" : pending ? "selected, not checked" : "no answer selected";
                return (
                  <Button
                    key={q.id}
                    size="sm"
                    className="size-11 gap-0.5 p-0 tabular-nums"
                    disabled={busy}
                    aria-current={i === index ? "step" : undefined}
                    variant={i === index ? "default" : q.answer ? "secondary" : "outline"}
                    onClick={() => goTo(i)}
                    aria-label={`Go to question ${i + 1}, ${state}`}
                  >
                    {i + 1}
                    {q.answer ? (
                      <RiCheckLine aria-hidden className="size-3.5!" />
                    ) : (
                      pending && <RiPencilLine aria-hidden className="size-3!" />
                    )}
                  </Button>
                );
              })}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <RiCheckLine size={15} aria-hidden /> Checked
              </span>
              <span className="flex items-center gap-1">
                <RiPencilLine size={13} aria-hidden /> Selected, not checked
              </span>
            </div>
          </nav>
        </div>
      </header>
      <Card className="reveal quiz-task" key={question.id}>
        <CardHeader>
          <h2 ref={heading} tabIndex={-1} className="guide-title outline-none">
            <span className="sr-only">
              Question {index + 1} of {total}.{" "}
            </span>
            {question.text}
          </h2>
          {question.terrain && <p className="text-primary font-bold">{question.terrain.name}</p>}
        </CardHeader>

        <CardContent className="answers flex flex-col gap-3">
          {question.options.map((option, i) => (
            <button
              key={option.id}
              type="button"
              className={optionClass(option.id)}
              disabled={!!answer || submit.isPending}
              aria-pressed={answer ? answer.selectedOptionId === option.id : pick === option.id}
              onClick={() => remember(question.id, option.id)}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted font-black">
                {answer?.correctOptionId === option.id ? (
                  <RiCheckLine aria-label="Correct answer" />
                ) : answer?.selectedOptionId === option.id ? (
                  <RiCloseLine aria-label="Your answer" />
                ) : (
                  String.fromCharCode(65 + i)
                )}
              </span>
              <span className="min-w-0 flex-1">{option.text}</span>
              {!answer && pick === option.id && (
                <RiPencilLine aria-hidden size={17} className="shrink-0 text-primary" />
              )}
            </button>
          ))}

          {answer && (
            <div
              ref={feedback}
              tabIndex={-1}
              role="status"
              className="reveal mt-2 rounded-lg bg-muted p-3 text-base"
            >
              <p className="font-medium">
                {answer.isCorrect
                  ? `Correct! +${answer.pointsAwarded} points`
                  : "Good try! The answer is " +
                    question.options.find((o) => o.id === answer.correctOptionId)?.text +
                    "."}
              </p>
              {answer.explanation && <p className="mt-1 text-muted-foreground">{answer.explanation}</p>}
            </div>
          )}
          {!answer && (
            <p id="check-warning" className="mt-1 text-sm text-muted-foreground">
              {pick && <strong>Not checked yet. </strong>}Once you check an answer, you can’t change it.
            </p>
          )}
          {answer && isLast && firstUnanswered !== -1 && (
            <Button variant="outline" disabled={busy} onClick={() => goTo(firstUnanswered)}>
              Review {unansweredCount} unchecked {unansweredCount === 1 ? "question" : "questions"}
            </Button>
          )}

          {submit.isError && (
            <Alert variant="destructive">
              <AlertDescription>{submit.error.message}</AlertDescription>
            </Alert>
          )}
          {finish.isError && (
            <Alert variant="destructive">
              <AlertDescription>{finish.error.message}</AlertDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="flex-wrap justify-between gap-2 max-sm:[&_button]:px-3">
          <Button
            variant="outline"
            disabled={index === 0 || submit.isPending || finish.isPending}
            onClick={() => goTo(index - 1)}
          >
            Previous
          </Button>

          {!answer ? (
            <Button
              aria-describedby="check-warning"
              disabled={!pick || busy}
              onClick={() => {
                if (!pick) return;
                setSearchParams({ q: String(index + 1) }, { replace: true });
                submit.mutate({ questionId: question.id, optionId: pick });
              }}
            >
              {submit.isPending ? "Checking…" : "Check answer"}
            </Button>
          ) : isLast ? (
            <Button disabled={finish.isPending} onClick={handleFinish}>
              {finish.isPending ? "Finishing…" : "Finish quiz"}
            </Button>
          ) : (
            <Button onClick={() => goTo(index + 1)}>Next</Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
