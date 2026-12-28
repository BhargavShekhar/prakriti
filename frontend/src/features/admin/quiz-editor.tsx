import { RiAddLine, RiCloseLine } from "@remixicon/react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { request } from "../../lib/api";
import { querykey } from "../../lib/query-key";
import { PackManager } from "./pack-manager";

const blank = () => ({ text: "", options: ["", ""], points: 10, explanation: "", correct: -1 });

export function QuizEditor() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([blank()]);
  const client = useQueryClient();
  const publish = useMutation({
    mutationFn: () =>
      request<{ name: string }>({
        url: "/api/admin/quizzes",
        method: "POST",
        data: { name, description, questions },
      }),
    onSuccess() {
      setName("");
      setDescription("");
      setQuestions([blank()]);
      client.invalidateQueries({ queryKey: querykey.packs.all });
    },
  });

  function update(index: number, patch: Partial<ReturnType<typeof blank>>) {
    setQuestions(questions.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  }

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_18rem]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          publish.mutate();
        }}
      >
        <fieldset disabled={publish.isPending} className="grid gap-5">
          <label className="grid gap-2 font-medium">
            Quiz title
            <Input
              required
              maxLength={200}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Life along the river"
            />
          </label>
          <label className="grid gap-2">
            Introduction (optional)
            <Input maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          {questions.map((q, i) => (
            <fieldset key={i} className="grid min-w-0 gap-4 border-t py-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black">Question {i + 1}</h3>
                {questions.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setQuestions(questions.filter((_, n) => n !== i))}
                  >
                    Remove question
                  </Button>
                )}
              </div>
              <Input
                aria-label="Question text"
                placeholder="What would you like to ask?"
                required
                maxLength={500}
                value={q.text}
                onChange={(e) => update(i, { text: e.target.value })}
              />
              <p className="text-sm text-muted-foreground">Select the circle next to the correct answer.</p>
              {q.options.map((option, j) => (
                <div key={j} className="flex items-center gap-3">
                  <input
                    aria-label={`Mark option ${j + 1} correct`}
                    className="size-5 accent-primary"
                    type="radio"
                    name={`answer-${i}`}
                    required
                    checked={q.correct === j}
                    onChange={() => update(i, { correct: j })}
                  />
                  <Input
                    required
                    maxLength={200}
                    placeholder={`Option ${j + 1}`}
                    aria-label={`Option ${j + 1}`}
                    value={option}
                    onChange={(e) =>
                      update(i, { options: q.options.map((o, k) => (k === j ? e.target.value : o)) })
                    }
                  />
                  {q.options.length > 2 && (
                    <Button
                      type="button"
                      aria-label="Remove option"
                      variant="ghost"
                      onClick={() => update(i, { options: q.options.filter((_, k) => j !== k), correct: -1 })}
                    >
                      <RiCloseLine aria-hidden />
                    </Button>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={q.options.length >= 6}
                  onClick={() => update(i, { options: [...q.options, ""] })}
                >
                  <RiAddLine aria-hidden /> Option
                </Button>
                <label className="flex items-center gap-2 text-sm">
                  Points
                  <Input
                    className="w-20"
                    required
                    type="number"
                    min={1}
                    max={100}
                    value={q.points || ""}
                    onChange={(e) => update(i, { points: Number(e.target.value) })}
                  />
                </label>
              </div>
              <Input
                placeholder="Explain the answer (optional)"
                aria-label="Explanation"
                maxLength={500}
                value={q.explanation}
                onChange={(e) => update(i, { explanation: e.target.value })}
              />
            </fieldset>
          ))}
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={questions.length >= 25}
              onClick={() => setQuestions([...questions, blank()])}
            >
              <RiAddLine aria-hidden /> Add question
            </Button>
            <Button type="submit">{publish.isPending ? "Publishing…" : "Publish to all students"}</Button>
          </div>
          {publish.error && (
            <p role="alert" className="text-destructive">
              {publish.error.message}
            </p>
          )}
          {publish.data && (
            <p role="status" className="text-primary">
              Published “{publish.data.name}” as a new pack.
            </p>
          )}
        </fieldset>
      </form>
      <PackManager onChange={publish.reset} />
    </div>
  );
}
