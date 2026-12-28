import { FieldArt } from "../../../components/field-art";
import { Celebration } from "../../../components/brand";
import { useState } from "react";
import { Link } from "react-router";

import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Button, buttonVariants } from "../../../components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../../../components/ui/card";

import { useCheckIn, useSubmitCheckIn } from "../hooks/use-check-in";

const SCALE = [1, 2, 3, 4, 5];

export function CheckInPage() {
  const { data, isPending, isError, error, refetch } = useCheckIn();
  const submit = useSubmitCheckIn();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [closeness, setCloseness] = useState<number | null>(null);

  if (isPending) return <p role="status">Opening your check-in…</p>;
  if (isError)
    return (
      <Alert variant="destructive">
        <AlertDescription>
          {error.message}
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    );

  if (data.status === "DONE" || submit.isSuccess) {
    return (
      <div className="mx-auto max-w-lg p-4">
        <Card>
          <CardHeader className="items-center text-center">
            <Celebration />
            <CardTitle>Thank you!</CardTitle>
            <p className="text-sm text-muted-foreground">Your check-in has been saved.</p>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Link to="/" className={buttonVariants()}>
              Back to home
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { questions } = data;
  const total = questions.length;

  if (total === 0) {
    return <p className="p-6 text-sm text-muted-foreground">No check-in is available yet.</p>;
  }

  const onClosenessStep = step === total;
  const question = questions[step];

  function handleSubmit() {
    if (closeness === null) return;

    submit.mutate({
      answers: questions.map((q) => ({ questionId: q.id, optionId: answers[q.id]! })),
      closeness,
    });
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1>Nature check-in</h1>
          <p className="mt-2 text-balance">There’s no score. Choose what feels right.</p>
        </div>
        <div className="w-1/6 max-w-24 shrink-0">
          <FieldArt index={4} />
        </div>
      </header>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          {onClosenessStep ? "Last question" : `Question ${step + 1} of ${total + 1}`}
        </p>
        <div className="h-2 rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary transition-all"
            style={{ width: `${((step + 1) / (total + 1)) * 100}%` }}
          />
        </div>
      </div>

      <Card className="reveal max-sm:[--card-spacing:1rem]" key={step}>
        {onClosenessStep ? (
          <>
            <CardHeader>
              <CardTitle className="text-lg leading-snug">
                How close do you feel to nature right now?
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <div className="grid grid-cols-5 gap-2 [&_button]:px-1">
                {SCALE.map((n) => (
                  <Button
                    key={n}
                    type="button"
                    disabled={submit.isPending}
                    variant={closeness === n ? "default" : "outline"}
                    onClick={() => setCloseness(n)}
                    aria-pressed={closeness === n}
                    aria-label={`${n} out of 5`}
                  >
                    {n}
                  </Button>
                ))}
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Not close</span>
                <span>Very close</span>
              </div>

              {submit.isError && (
                <Alert variant="destructive">
                  <AlertDescription>{submit.error.message}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </>
        ) : (
          <>
            <CardHeader>
              <CardTitle className="text-lg leading-snug">{question!.text}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {question!.options.map((o) => {
                const selected = answers[question!.id] === o.id;

                return (
                  <button
                    key={o.id}
                    aria-pressed={selected}
                    type="button"
                    disabled={submit.isPending}
                    className={`w-full rounded-lg border p-4 text-left text-base transition ${
                      selected ? "border-primary bg-secondary font-black" : "border-input hover:bg-muted"
                    }`}
                    onClick={() => setAnswers((prev) => ({ ...prev, [question!.id]: o.id }))}
                  >
                    {o.text}
                  </button>
                );
              })}
            </CardContent>
          </>
        )}

        <CardFooter className="justify-between">
          <Button
            variant="outline"
            disabled={step === 0 || submit.isPending}
            onClick={() => setStep(step - 1)}
          >
            Back
          </Button>

          {onClosenessStep ? (
            <Button disabled={closeness === null || submit.isPending} onClick={handleSubmit}>
              {submit.isPending ? "Submitting…" : "Submit"}
            </Button>
          ) : (
            <Button disabled={!answers[question!.id]} onClick={() => setStep(step + 1)}>
              Next
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
