import { ExplorePlay } from "./explore-play";
import { Link } from "react-router";
import { RiArrowRightLine, RiCameraLine, RiMentalHealthLine, RiTrophyLine } from "@remixicon/react";
import { authClient } from "../../../lib/auth-client";
import { QuizSection } from "../../quiz/components/quiz-section";
import { useCheckIn } from "../../checkin/hooks/use-check-in";
import { useDiscovery } from "../../observe/hooks/use-discovery";
import { useObservations } from "../../observe/hooks/use-observations";
import { discoveryLabel, journalLink } from "../../observe/journal";
import { usePacks } from "../../packs/hooks/use-packs";

export function Dashboard() {
  const { data: session } = authClient.useSession();
  const checkIn = useCheckIn();
  const { draft, create, savedCategories } = useDiscovery();
  const entries = useObservations();
  const packs = usePacks();
  const name = session?.user.name?.split(" ")[0] || "explorer";

  return (
    <>
      <section className="river">
        <div>
          <h1 className={name.length > 12 ? "long-name" : undefined}>Hi, {name}!</h1>
          <p>What will you spot today?</p>
          {packs.data?.length === 0 ? (
            <p className="text-sm">Ask your teacher to publish a pack to start collecting photos.</p>
          ) : (
            <Link to="/observe" className="camera-link">
              <RiCameraLine size={22} />
              {create.isPending
                ? "Saving…"
                : draft.photo && !create.isSuccess
                  ? "Continue discovery"
                  : "Add photo"}
            </Link>
          )}
        </div>
      </section>
      {checkIn.data?.status === "PENDING" && checkIn.data.questions.length > 0 && (
        <Link className="checkin-link" to="/check-in">
          <RiMentalHealthLine size={24} aria-hidden />
          <strong>Nature check-in</strong>
          <span>How do you feel about nature today?</span>
          <RiArrowRightLine className="ml-auto" />
        </Link>
      )}
      {checkIn.error && (
        <button className="text-action mx-auto flex!" onClick={() => checkIn.refetch()}>
          Try loading your check-in again
        </button>
      )}
      <div className="dashboard">
        <ExplorePlay />
        <section>
          <header className="section-heading">
            <h2>Nature quizzes</h2>
            <Link className="text-action" to="/leaderboard">
              <RiTrophyLine size={18} /> Ranks
            </Link>
          </header>
          <QuizSection />
        </section>
        <section className="journal-preview">
          <header className="section-heading">
            <h2>My journal</h2>
            <Link className="text-action" to="/journal">
              Open journal <RiArrowRightLine size={17} />
            </Link>
          </header>
          {entries.isPending ? (
            <p role="status">Opening your journal…</p>
          ) : entries.isError ? (
            <button onClick={() => entries.refetch()}>Try loading your journal again</button>
          ) : entries.data.length ? (
            <div className="recent">
              {entries.data.slice(0, 4).map((entry, index) => (
                <Link
                  key={entry.id}
                  to={journalLink(entry.id)}
                  aria-label={`Open journal photo ${index + 1}. ${discoveryLabel(entry, savedCategories[entry.id]).title}. ${entry.pack.name}`}
                >
                  <img loading="lazy" src={entry.imageUrl} alt="" />
                  <strong>{discoveryLabel(entry, savedCategories[entry.id]).title}</strong>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">
              Your first discovery will appear here when you add a photo.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
