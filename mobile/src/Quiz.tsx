import { useState } from "react";
import { View } from "react-native";
import { ArrowRight, Check, ChevronRight, Sparkles, Trophy } from "lucide-react-native";
import { api, type CheckIn, type Go, type LocationFix, type Pack, type Question, useData } from "./api";
import {
  Celebration,
  Btn,
  Chip,
  ErrorText,
  Hint,
  Loading,
  Motion,
  Page,
  T,
  Tap,
  Title,
  c,
  s,
  useAction,
} from "./ui";
import { LocationPicker } from "./LocationPicker";
import { Panda } from "./Forest";

type Summary = { attemptId: string; packSlug: string; status: "IN_PROGRESS" | "FINISHED"; score: number };
type Answer = {
  isCorrect: boolean;
  pointsAwarded: number;
  correctOptionId: string;
  explanation: string | null;
  selectedOptionId: string;
};
type Attempt = {
  pack: Pack;
  questions: (Question & { answer: Answer | null })[];
  score: number;
  maxScore: number;
  status: Summary["status"];
};

export function QuizList({ open, go }: { open: (id: string) => void; go: Go }) {
  const packs = useData<Pack[]>("packs");
  const attempts = useData<Summary[]>("me/attempts");
  const [selected, select] = useState("");
  const [fix, setFix] = useState<LocationFix | null>(null);
  const action = useAction();
  function start() {
    action.run(async () => {
      const result = await api<{ attemptId: string }>("packs/" + encodeURIComponent(selected) + "/attempts", {
        ...fix,
      });
      open(result.attemptId);
    });
  }
  if (!packs.data) return <Loading {...packs} />;
  if (!attempts.data) return <Loading {...attempts} />;
  return (
    <Page>
      <Title>Nature quizzes</Title>
      <Hint>One try per quiz. You can pause and come back. Checked answers are final.</Hint>
      {!packs.data.length && <T>No quizzes yet. Check back soon.</T>}
      {packs.data.map((p, i) => {
        const attempt = attempts.data?.find((a) => a.packSlug === p.slug);
        const finished = attempt?.status === "FINISHED";
        return (
          <View key={p.slug} style={s.card}>
            <Tap
              disabled={action.busy}
              onPress={() => {
                if (attempt) open(attempt.attemptId);
                else {
                  select(selected === p.slug ? "" : p.slug);
                  setFix(null);
                }
              }}
              style={s.row}
            >
              <View
                style={[
                  s.center,
                  {
                    backgroundColor: [c.peach, c.mint, c.blue][i % 3],
                    borderRadius: 18,
                    width: 54,
                    height: 54,
                  },
                ]}
              >
                {finished ? <Trophy color={c.ink} /> : <Sparkles color={c.ink} />}
              </View>
              <View style={s.grow}>
                <T bold size={19}>
                  {p.name}
                </T>
                <T color={c.green} bold size={14}>
                  {finished ? attempt.score + " points · Results" : attempt ? "Keep playing" : "New quiz"}
                </T>
              </View>
              <ChevronRight color={c.muted} />
            </Tap>
            {selected === p.slug && (
              <>
                {p.description && <Hint>{p.description}</Hint>}
                <LocationPicker value={fix} change={setFix} disabled={action.busy}>
                  {(searching) => (
                    <>
                      <ErrorText message={action.error} />
                      <Btn
                        title="Start quiz"
                        disabled={searching}
                        busy={action.busy}
                        onPress={start}
                        icon={ArrowRight}
                      />
                    </>
                  )}
                </LocationPicker>
              </>
            )}
          </View>
        );
      })}
      <Btn title="Leaderboard" icon={Trophy} tone="gold" onPress={() => go("Ranks")} />
    </Page>
  );
}

function Options({
  question,
  value,
  choose,
  answer,
  disabled,
}: {
  question: Question;
  value?: string;
  choose: (id: string) => void;
  answer?: Answer | null;
  disabled?: boolean;
}) {
  return (
    <View style={s.group}>
      <T size={21} bold>
        {question.text}
      </T>
      {question.options.map((o, i) => {
        const correct = answer?.correctOptionId === o.id;
        const selected = o.id === value;
        return (
          <Tap
            key={o.id}
            selected={selected}
            disabled={disabled}
            label={
              answer ? (correct ? "Correct answer. " : selected ? "Your answer. " : "") + o.text : undefined
            }
            onPress={() => {
              if (!answer) choose(o.id);
            }}
            style={[
              s.row,
              s.card,
              {
                padding: 14,
                backgroundColor: correct ? c.mint : selected ? (answer ? c.peach : c.blue) : c.white,
                borderWidth: 2,
                borderColor: correct || selected ? c.green : c.line,
              },
            ]}
          >
            <View
              style={[
                s.center,
                {
                  height: 34,
                  width: 34,
                  borderRadius: 12,
                  backgroundColor: correct || selected ? c.green : c.cream,
                },
              ]}
            >
              {correct ? (
                <Check color="white" />
              ) : (
                <T bold color={selected ? c.white : c.ink}>
                  {String.fromCharCode(65 + i)}
                </T>
              )}
            </View>
            <View style={s.grow}>
              <T>{o.text}</T>
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

export function Quiz({ id, leave }: { id: string; leave: () => void }) {
  const path = "attempts/" + id;
  const quiz = useData<Attempt>(path);
  const action = useAction();
  const [selected, select] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const attempt = quiz.data;
  if (!attempt) return <Loading {...quiz} />;
  const index = attempt.questions.findIndex((q) => !q.answer);
  const q = attempt.questions[index];
  if (attempt.status === "FINISHED")
    return (
      <Page>
        <Motion float style={s.center}>
          <Panda size={148} />
          <Celebration />
        </Motion>
        <T size={27} center bold>
          Quiz complete!
        </T>
        <T size={23} center bold color={c.green}>
          {attempt.score} / {attempt.maxScore} points
        </T>
        <Btn title="Back to quizzes" onPress={leave} />
        {attempt.questions.map((q) => (
          <View style={s.card} key={q.id}>
            <T bold>{q.text}</T>
            <T color={c.green}>Answer · {q.options.find((o) => o.id === q.answer?.correctOptionId)?.text}</T>
            {!q.answer?.isCorrect && (
              <Hint>
                Your pick · {q.options.find((o) => o.id === q.answer?.selectedOptionId)?.text || "Skipped"}
              </Hint>
            )}
            {q.answer?.explanation && <Hint>{q.answer.explanation}</Hint>}
          </View>
        ))}
      </Page>
    );
  const last = !q || index === attempt.questions.length - 1;
  function advance() {
    action.run(async () => {
      if (q && !answer) {
        const result = await api<Answer>(path + "/answers", { questionId: q.id, optionId: selected });
        setAnswer({ ...result, selectedOptionId: selected });
      } else {
        if (last) await api(path + "/finish", {});
        select("");
        setAnswer(null);
        quiz.retry();
      }
    });
  }
  return (
    <Page>
      <Title>{attempt.pack.name}</Title>
      {q ? (
        <>
          <Hint>
            Question {index + 1} of {attempt.questions.length} ·{" "}
            {attempt.score + (answer?.pointsAwarded ?? 0)} points
          </Hint>
          <View style={{ height: 10, backgroundColor: c.line, borderRadius: 10 }}>
            <View
              style={{
                height: 10,
                borderRadius: 10,
                backgroundColor: c.green,
                width: `${(100 * (index + (answer ? 1 : 0))) / attempt.questions.length}%`,
              }}
            />
          </View>
          <Options question={q} choose={select} value={selected} disabled={action.busy} answer={answer} />
          {answer && (
            <View accessibilityLiveRegion="polite">
              <Motion style={[s.card, { backgroundColor: answer.isCorrect ? c.mint : c.peach }]}>
                {answer.isCorrect && <Celebration />}
                <T bold>
                  {answer.isCorrect
                    ? `Great work! +${answer.pointsAwarded} points`
                    : "Good try! The answer is " +
                      q.options.find((o) => o.id === answer.correctOptionId)?.text +
                      "."}
                </T>
                {answer.explanation && <T>{answer.explanation}</T>}
              </Motion>
            </View>
          )}
        </>
      ) : (
        <T>All answers saved. Ready for your score?</T>
      )}
      <ErrorText message={action.error} />
      <Btn
        title={q && !answer ? "Check answer" : last ? "Finish quiz" : "Next question"}
        disabled={!!q && !selected}
        icon={ArrowRight}
        busy={action.busy}
        onPress={advance}
      />
      {action.error && (
        <Btn
          title="Reload saved answers"
          tone="mint"
          onPress={() => {
            select("");
            setAnswer(null);
            quiz.retry();
          }}
        />
      )}
    </Page>
  );
}

export function CheckInForm({ go }: { go: Go }) {
  const check = useData<CheckIn>("check-in");
  const [answers, set] = useState<Record<string, string>>({});
  const [closeness, rate] = useState(0);
  const action = useAction();
  if (!check.data) return <Loading {...check} />;
  if (check.data.status === "DONE")
    return (
      <Page>
        <Title>Thanks for checking in!</Title>
        <Btn title="Explore" onPress={() => go("Home")} />
      </Page>
    );
  const questions = check.data.questions;
  return (
    <Page>
      <Title>Nature check-in</Title>
      <Hint>This won’t change your score. Choose what feels right.</Hint>
      {questions.map((q) => (
        <Options
          key={q.id}
          question={q}
          value={answers[q.id]}
          choose={(id) => set({ ...answers, [q.id]: id })}
        />
      ))}
      <T bold size={20}>
        How close do you feel to nature?
      </T>
      <View style={s.wrap}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Chip key={n} active={n === closeness} title={String(n)} onPress={() => rate(n)} />
        ))}
      </View>
      <Hint>1 means far away. 5 means very close.</Hint>
      <ErrorText message={action.error} />
      {questions.some((q) => !answers[q.id]) && (
        <Hint>Choose an answer for every question before sending.</Hint>
      )}
      <Btn
        title="Send check-in"
        busy={action.busy}
        disabled={!closeness || !questions.every((q) => answers[q.id])}
        onPress={() =>
          action.run(async () => {
            await api("check-in", {
              closeness,
              answers: questions.map((q) => ({ questionId: q.id, optionId: answers[q.id] })),
            });
            check.retry();
          })
        }
      />
    </Page>
  );
}

type Board = {
  entries: { rank: number; name: string; score: number; isYou: boolean }[];
  me: { rank: number; score: number } | null;
};
export function Ranks() {
  const packs = useData<Pack[]>("packs");
  const [pack, setPack] = useState("");
  const slug = pack || packs.data?.[0]?.slug;
  const board = useData<Board>(slug ? "packs/" + encodeURIComponent(slug) + "/leaderboard" : null);
  if (!packs.data) return <Loading {...packs} />;
  return (
    <Page>
      <Title>Leaderboard</Title>
      <View style={s.wrap}>
        {packs.data.map((p) => (
          <Chip key={p.slug} title={p.name} active={p.slug === slug} onPress={() => setPack(p.slug)} />
        ))}
      </View>
      {!slug ? (
        <Hint>No packs yet.</Hint>
      ) : !board.data ? (
        <Loading {...board} />
      ) : (
        <>
          {board.data.me && (
            <T bold color={c.green}>
              Your rank · #{board.data.me.rank} · {board.data.me.score} points
            </T>
          )}
          {!board.data.entries.length && <Hint>Finish a quiz to get the first spot!</Hint>}
          {board.data.entries.map((e) => (
            <View style={[s.row, s.card, e.isYou && { backgroundColor: c.mint }]} key={e.rank}>
              <T bold>#{e.rank}</T>
              <View style={s.grow}>
                <T bold>
                  {e.name}
                  {e.isYou ? " (you)" : ""}
                </T>
              </View>
              <T>{e.score} pts</T>
            </View>
          ))}
        </>
      )}
    </Page>
  );
}
