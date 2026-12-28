import { usePassport, AwardNotice } from "./explorer/passport";
import { feedback, Trail } from "./explorer/motion";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { ArrowRight, Check, ChevronRight, Pencil, Trophy } from "lucide-react-native";
import { api, type CheckIn, type Go, type LocationFix, type Pack, type Question, useData } from "./api";
import { Btn, Chip, ErrorText, Hint, Loading, Motion, Page, T, Tap, Title, c, s, useAction } from "./ui";
import { LocationPicker } from "./LocationPicker";
import { Habitat, Live, Sheet, Tool } from "./games/shared";
import { Panda } from "./Forest";

type Summary = { attemptId: string; packSlug: string; status: "IN_PROGRESS" | "FINISHED"; score: number };
type Answer = {
  isCorrect: boolean;
  pointsAwarded: number;
  correctOptionId: string | null;
  explanation: string | null;
  selectedOptionId: string | null;
};
type Attempt = {
  pack: Pack;
  questions: (Question & { answer: Answer | null })[];
  score: number;
  maxScore: number;
  status: Summary["status"];
};

export function QuizList({
  open,
  go,
  inline = false,
}: {
  open: (id: string) => void;
  go: Go;
  inline?: boolean;
}) {
  const content = <QuizPacks open={open} go={go} />;
  return inline ? content : <Page>{content}</Page>;
}
function QuizPacks({ open, go }: { open: (id: string) => void; go: Go }) {
  const packs = useData<Pack[]>("packs");
  const attempts = useData<Summary[]>("me/attempts");
  const { award } = usePassport();
  useEffect(() => {
    if (attempts.data?.some((a) => a.status === "FINISHED")) award(["leaf"], false);
  }, [attempts.data, award]);
  const [selected, select] = useState("");
  const [fix, setFix] = useState<LocationFix | null>(null);
  const action = useAction();
  function start() {
    action.run(async () => {
      const result = await api<{ attemptId: string }>("packs/" + encodeURIComponent(selected) + "/attempts", {
        ...(fix ? { lat: fix.lat, lng: fix.lng, accuracy: fix.accuracy } : {}),
      });
      open(result.attemptId);
    });
  }
  if (!packs.data) return <Loading {...packs} />;
  if (!attempts.data) return <Loading {...attempts} />;
  const byPack = new Map(attempts.data.map((a) => [a.packSlug, a]));
  const active = (p: Pack) => Number(byPack.get(p.slug)?.status === "IN_PROGRESS");
  return (
    <>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        <View style={{ flexGrow: 1, flexBasis: 190 }}>
          <Title>Nature quizzes</Title>
        </View>
        <Tool title="Ranks" icon={Trophy} onPress={() => go("Ranks")} />
      </View>
      <Hint>One try per quiz. You can pause and come back. Checked answers are final.</Hint>
      {!packs.data.length && <T>No quizzes yet. Check back soon.</T>}
      {[...packs.data]
        .sort((a, b) => active(b) - active(a))
        .map((p) => {
          const attempt = byPack.get(p.slug);
          const finished = attempt?.status === "FINISHED";
          return (
            <View
              key={p.slug}
              style={{ gap: 8, borderBottomWidth: 1, borderColor: c.line, paddingBottom: 14 }}
            >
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
                <Habitat slug={p.slug} />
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
              {p.description && <Hint>{p.description}</Hint>}
              {!!p.terrains?.length && <Hint>{p.terrains.map((t) => t.terrain.name).join(" · ")}</Hint>}
              {selected === p.slug && (
                <>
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
    </>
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

export type Drafts = Record<string, { current: string; picks: Record<string, string> }>;
export function Quiz({ id, leave, drafts }: { id: string; leave: () => void; drafts: Drafts }) {
  const { award, quizNotice } = usePassport();
  const path = "attempts/" + encodeURIComponent(id);
  const quiz = useData<Attempt>(path);
  const action = useAction();
  const [draft, set] = useState(() => drafts[id] ?? { current: "", picks: {} });
  const [answers, record] = useState<Record<string, Answer>>({});
  const [expanded, toggle] = useState(false);
  const [confirm, ask] = useState(false);
  const attempt = quiz.data;
  if (!attempt) return <Loading {...quiz} />;
  const questions = attempt.questions.map((q) => ({ ...q, answer: q.answer ?? answers[q.id] }));
  if (!questions.length)
    return (
      <Page>
        <Title>No questions yet</Title>
        <Btn title="Back to quizzes" onPress={leave} />
      </Page>
    );
  const first = questions.findIndex((q) => !q.answer);
  const requested = questions.findIndex((q) => q.id === draft.current);
  const index = requested >= 0 ? requested : first >= 0 ? first : questions.length - 1;
  const q = questions[index],
    answer = q.answer;
  const selected = answer?.selectedOptionId ?? q.options.find((o) => o.id === draft.picks[q.id])?.id;
  const checked = questions.filter((q) => q.answer).length;
  const score =
    attempt.score +
    attempt.questions.reduce((n, q) => n + (q.answer ? 0 : (answers[q.id]?.pointsAwarded ?? 0)), 0);
  function remember(current: string, option?: string) {
    const next = { current, picks: option ? { ...draft.picks, [current]: option } : draft.picks };
    drafts[id] = next;
    set(next);
  }
  function jump(i: number) {
    remember(questions[i].id);
    toggle(false);
    action.clear();
  }
  function finish() {
    ask(false);
    action.run(async () => {
      await api(path + "/finish", {});
      award(["leaf"]);
      delete drafts[id];
      quiz.retry();
    });
  }
  if (attempt.status === "FINISHED")
    return (
      <Page>
        <Motion style={[s.center, { minHeight: 160 }]}>
          {quizNotice ? (
            <>
              <View style={{ marginBottom: -12 }}>
                <Panda size={94} />
              </View>
              <AwardNotice award={quizNotice} />
            </>
          ) : (
            <Panda size={148} />
          )}
        </Motion>
        <T size={27} center bold>
          Quiz complete!
        </T>
        <T size={23} center bold color={c.green}>
          {attempt.score} / {attempt.maxScore} points
        </T>
        <Hint>
          {questions.filter((q) => q.answer?.selectedOptionId).length} of {questions.length} questions
          answered
        </Hint>
        <Btn title="Back to quizzes" onPress={leave} />
        {questions.map((question, i) => (
          <View key={question.id} style={s.card}>
            <T bold>
              {i + 1}. {question.text}
            </T>
            <Hint>
              {question.answer?.selectedOptionId
                ? "+" + question.answer.pointsAwarded + " points"
                : "Not answered · 0"}
            </Hint>
            {question.options.map((o) => (
              <T key={o.id} color={o.id === question.answer?.correctOptionId ? c.green : c.ink}>
                {o.text}
                {o.id === question.answer?.correctOptionId ? " · Correct answer" : ""}
                {o.id === question.answer?.selectedOptionId ? " · Your pick" : ""}
              </T>
            ))}
            {question.answer?.explanation && <Hint>{question.answer.explanation}</Hint>}
          </View>
        ))}
      </Page>
    );
  const last = index === questions.length - 1;
  return (
    <Page key={q.id}>
      <View style={s.row}>
        <Habitat slug={attempt.pack.slug} />
        <View style={s.grow}>
          <Title>{attempt.pack.name}</Title>
          <Hint>
            Question {index + 1} of {questions.length} · {score} points
          </Hint>
        </View>
      </View>
      <Trail label="Answers checked" fraction={checked / questions.length} count={questions.length} />
      {questions.length > 5 && (
        <Tool
          title={expanded ? "Hide questions" : "All questions · " + checked + " checked"}
          onPress={() => toggle(!expanded)}
        />
      )}
      {(questions.length <= 5 || expanded) && (
        <View style={s.wrap}>
          {questions.map((item, i) => (
            <Tap
              key={item.id}
              label={
                "Question " +
                (i + 1) +
                (item.answer
                  ? ", checked"
                  : draft.picks[item.id]
                    ? ", selected, not checked"
                    : ", unanswered")
              }
              selected={i === index}
              disabled={action.busy}
              onPress={() => jump(i)}
              style={[
                s.row,
                s.center,
                {
                  gap: 2,
                  minWidth: 48,
                  minHeight: 48,
                  borderRadius: 12,
                  backgroundColor: i === index ? c.gold : item.answer ? c.mint : c.white,
                },
              ]}
            >
              <T bold>{i + 1}</T>
              {item.answer ? (
                <Check color={c.green} size={16} />
              ) : draft.picks[item.id] ? (
                <Pencil size={15} color={c.green} />
              ) : null}
            </Tap>
          ))}
        </View>
      )}
      {q.terrain && (
        <T bold color={c.green}>
          {q.terrain.name}
        </T>
      )}
      <Options
        question={q}
        choose={(choice) => remember(q.id, choice)}
        value={selected}
        disabled={action.busy}
        answer={answer}
      />
      {answer ? (
        <View style={[s.card, { backgroundColor: answer.isCorrect ? c.mint : c.peach }]}>
          <Live>
            {answer.isCorrect
              ? "Great work! +" + answer.pointsAwarded + " points"
              : "Good try! The answer is " +
                q.options.find((o) => o.id === answer.correctOptionId)?.text +
                "."}
          </Live>
          {answer.explanation && <T>{answer.explanation}</T>}
        </View>
      ) : (
        <Hint>{selected ? "Not checked yet. " : ""}Once you check an answer, you can’t change it.</Hint>
      )}
      <ErrorText message={action.error} />
      {answer && last && first !== -1 && (
        <Btn
          title={"Review unchecked questions (" + (questions.length - checked) + ")"}
          tone="mint"
          disabled={action.busy}
          onPress={() => jump(first)}
        />
      )}
      <Btn
        title={!answer ? "Check answer" : last ? "Finish quiz" : "Next question"}
        busy={action.busy}
        disabled={!answer && !selected}
        onPress={() => {
          if (!answer && selected)
            action.run(async () => {
              const result = await api<Answer>(path + "/answers", { questionId: q.id, optionId: selected });
              remember(q.id);
              if (result.isCorrect) feedback("step");
              record({ ...answers, [q.id]: { ...result, selectedOptionId: selected } });
            });
          else if (!last) jump(index + 1);
          else if (first !== -1) ask(true);
          else finish();
        }}
      />
      {index > 0 && (
        <Btn title="Previous" tone="mint" disabled={action.busy} onPress={() => jump(index - 1)} />
      )}
      {!!action.error && (
        <Btn
          title="Reload saved answers"
          tone="mint"
          onPress={() => {
            action.clear();
            record({});
            quiz.retry();
          }}
        />
      )}
      {confirm && (
        <Sheet title="Finish this quiz?" close={() => ask(false)}>
          <T>Unchecked answers earn no points. You can’t change them after finishing.</T>
          <Btn
            title="Review answers"
            onPress={() => {
              ask(false);
              jump(first);
            }}
          />
          <Btn title="Finish anyway" tone="white" onPress={finish} />
        </Sheet>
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
