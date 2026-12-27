import { Link } from "react-router";
import { ArrowRight, Camera, Heart, BookOpen, Sparkles, Waves } from "lucide-react";
import { authClient } from "../../../lib/auth-client";
import { QuizSection } from "../../quiz/components/quiz-section";
import { useCheckIn } from "../../checkin/hooks/use-check-in";
import { useDiscovery } from "../../observe/hooks/use-discovery";
import { useObservations } from "../../observe/hooks/use-observations";
import { usePacks } from "../../packs/hooks/use-packs";

export function Dashboard() {
  const { data: session } = authClient.useSession();
  const checkIn = useCheckIn();
  const { draft, create } = useDiscovery();
  const entries = useObservations();
  const packs = usePacks();
  const name = session?.user.name?.split(" ")[0] || "explorer";

  return (
    <div className="dashboard">
      <section className="river">
        <h1>Hi, {name}!</h1>
        <p>What will you spot today?</p>
        {packs.data?.length === 0 ? (
          <p className="text-sm">Ask your teacher to publish a pack to start collecting photos.</p>
        ) : (
          <Link to="/observe" className="camera-link">
            <Camera size={22} />
            {create.isPending
              ? "Saving…"
              : draft.photo && !create.isSuccess
                ? "Continue discovery"
                : "Add photo"}
          </Link>
        )}
      </section>
      {checkIn.data?.status === "PENDING" && checkIn.data.questions.length > 0 && (
        <Link className="checkin-link" to="/check-in">
          <Heart fill="#ff9477" stroke="#9e442e" size={26} />
          <strong>Nature check-in</strong>
          <span>How do you feel about nature today?</span>
          <ArrowRight className="ml-auto" />
        </Link>
      )}
      {checkIn.error && (
        <button className="text-primary" onClick={() => checkIn.refetch()}>
          Try loading your check-in again
        </button>
      )}
      <Link to="/save-the-ganga" className="checkin-link ganga-link">
        <Waves color="#11687a" size={28} />
        <strong>Save the Ganga</strong>
        <span>Clean the river and bring back wildlife in 8 missions.</span>
        <b className="ml-auto">Play</b>
        <ArrowRight size={20} />
      </Link>
      <section>
        <h2 className="section-heading">
          <Sparkles fill="#ffd154" color="#975816" />
          Nature quizzes
        </h2>
        <QuizSection />
      </section>
      <section>
        <h2 className="section-heading">
          <BookOpen color="#217557" />
          My journal
          <Link
            to="/journal"
            className="ml-auto flex items-center gap-2 text-base tracking-normal text-primary"
          >
            Open journal <ArrowRight size={17} />
          </Link>
        </h2>
        {entries.isPending ? (
          <p>Opening your journal…</p>
        ) : entries.isError ? (
          <button onClick={() => entries.refetch()}>Try loading your journal again</button>
        ) : entries.data.length ? (
          <div className="recent">
            {entries.data.slice(0, 4).map((entry) => (
              <Link key={entry.id} to="/journal">
                <img src={entry.imageUrl} alt={entry.nameGuess || entry.pack.name} />
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Your first discovery will appear here when you add a photo.</p>
        )}
      </section>
    </div>
  );
}
