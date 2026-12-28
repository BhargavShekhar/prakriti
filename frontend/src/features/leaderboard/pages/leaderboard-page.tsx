import { Link, useSearchParams } from "react-router";
import { RiArrowLeftLine, RiTrophyFill, RiMedalFill } from "@remixicon/react";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Button } from "../../../components/ui/button";
import { Skeleton } from "../../../components/ui/skeleton";
import { usePacks } from "../../packs/hooks/use-packs";
import { useLeaderboard } from "../hooks/use-leaderboard";
import type { LeaderboardEntry } from "../types";
import "./leaderboard.css";

function RankRow({ rank, name, score, isYou }: LeaderboardEntry) {
  return (
    <li className="standing" aria-current={isYou || undefined}>
      <span className="place">
        {rank <= 3 && (
          <RiMedalFill size={26} aria-hidden color={["#a66b08", "#657985", "#a75334"][rank - 1]} />
        )}
        <span className="sr-only">Rank </span>
        {rank}
      </span>
      <strong>
        {name}
        {isYou && name !== "You" && <span className="ml-2 text-primary">(you)</span>}
      </strong>
      <span>{score} pts</span>
    </li>
  );
}

export function LeaderboardPage() {
  const packs = usePacks();
  const [params, setParams] = useSearchParams();
  const slug = params.get("pack") ?? packs.data?.[0]?.slug;
  const board = useLeaderboard(slug);
  const data = board.data;
  const meInTop = data?.entries.some((e) => e.isYou);

  return (
    <div className="ranks">
      <Link to="/" className="text-action">
        <RiArrowLeftLine size={18} /> Back to home
      </Link>
      <header>
        <div>
          <h1>Leaderboard</h1>
          {data && (
            <p className="mt-2">
              {data.totalFinished} {data.totalFinished === 1 ? "student has" : "students have"} finished this
              quiz.
            </p>
          )}
        </div>
        <RiTrophyFill className="shrink-0 text-accent" size={62} aria-hidden />
      </header>
      <div className="rank-packs" role="group" aria-label="Choose a nature pack">
        {packs.data?.map((p) => (
          <button
            key={p.id}
            aria-pressed={p.slug === slug}
            onClick={() => setParams({ pack: p.slug }, { replace: true })}
          >
            {p.name}
          </button>
        ))}
      </div>
      {packs.error && <Button onClick={() => packs.refetch()}>Try loading packs again</Button>}
      {packs.data?.length === 0 && <p className="empty-note">Scores will appear when a quiz is published.</p>}
      {(packs.isPending || (slug && board.isPending)) && !board.isError && (
        <div role="status" className="grid gap-3 pt-4">
          <span className="sr-only">Loading scores…</span>
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      )}
      {board.isError && (
        <Alert variant="destructive">
          <AlertDescription>
            {board.error.message}
            <Button variant="outline" onClick={() => board.refetch()}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {data &&
        (data.entries.length === 0 ? (
          <p className="empty-note">Nobody has finished this quiz yet. Be the first!</p>
        ) : (
          <ol aria-label="Quiz scores">
            {data.entries.map((entry, index) => (
              <RankRow key={index} {...entry} />
            ))}
            {data.me && !meInTop && <RankRow {...data.me} name="You" isYou />}
          </ol>
        ))}
      {data && !data.me && (
        <p className="mt-4 text-center text-muted-foreground">
          Finish this quiz to appear on the leaderboard.
        </p>
      )}
    </div>
  );
}
