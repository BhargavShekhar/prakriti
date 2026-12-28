import { useLocation, useParams } from "react-router";
import { useAttempt } from "../hooks/use-attempt";
import { QuizView } from "../components/quiz-view";
import { ResultView } from "../components/result-view";
import { Button } from "../../../components/ui/button";

export function QuizPage() {
    const { attemptId = "" } = useParams();
    const { data: attempt, isPending, isError, refetch } = useAttempt(attemptId);

    const status = useLocation().state?.locationStatus;
    const notice = status === "sent" ? "Your precise location was sent with this quiz for researchers."
        : status === "unavailable" ? "We couldn’t get a location. Your quiz started without it."
        : status === "off" ? "Your quiz started without sharing your location." : null;

    return (
        <>
            {notice && <p role="status" className="mx-auto mb-6 max-w-5xl bg-muted px-4 py-3 text-sm">{notice}</p>}
            {isPending ? <p role="status" className="p-6 text-sm text-muted-foreground">Loading quiz…</p>
                : isError ? (
                    <div className="mx-auto grid max-w-2xl justify-items-start gap-3 p-4">
                        <p role="alert">We couldn’t load your quiz.</p>
                        <Button variant="outline" onClick={() => refetch()}>Try again</Button>
                    </div>
                )
                : attempt.status === "FINISHED" ? <ResultView attempt={attempt} />
                : <QuizView attempt={attempt} />}
        </>
    );
}
