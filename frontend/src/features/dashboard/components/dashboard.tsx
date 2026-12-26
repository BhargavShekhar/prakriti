
import type { ComponentType } from "react";
import { Link } from "react-router";
import {
    RiBookOpenLine,
    RiCameraLine,
    RiMapPinLine,
    RiTrophyLine,
} from "@remixicon/react";

import { authClient } from "../../../lib/auth-client";
import { Badge } from "../../../components/ui/badge";
import { buttonVariants } from "../../../components/ui/button";
import { QuizSection } from "../../quiz/components/quiz-section";
import { useCheckIn } from "../../checkin/hooks/use-check-in";

interface ExploreItem {
    label: string;
    description: string;
    icon: ComponentType<{ className?: string }>;
    to?: string;
}

const explore: ExploreItem[] = [
    { label: "Observe", description: "Photograph plants and animals", icon: RiCameraLine, to: "/observe" },
    { label: "Journal", description: "Your observations over time", icon: RiBookOpenLine, to: "/journal" },
    { label: "Map", description: "See where your class explored", icon: RiMapPinLine, to: "/map" },
    { label: "Leaderboard", description: "Top scores in your pack", icon: RiTrophyLine, to: "/leaderboard" },
];

export function Dashboard() {
    const { data: session } = authClient.useSession();
    const checkIn = useCheckIn();
    const firstName = session?.user.name?.split(" ")[0] ?? "there";

    return (
        <div className="mx-auto flex max-w-5xl flex-col gap-8 p-4">
            <section className="rounded-xl bg-primary p-6 text-primary-foreground">
                <p className="text-sm opacity-80">Welcome back,</p>
                <h1 className="text-2xl font-semibold">{firstName}</h1>
                <p className="mt-1 text-sm opacity-90">What will you notice today?</p>
            </section>

            {checkIn.data?.status === "PENDING" && checkIn.data.questions.length > 0 && (
                <Link
                    to="/check-in"
                    className="flex items-center justify-between gap-4 rounded-xl border border-primary/40 bg-primary/10 p-4"
                >
                    <div>
                        <p className="font-medium">Nature check-in</p>
                        <p className="text-sm text-muted-foreground">
                            {checkIn.data.questions.length} short questions to start
                        </p>
                    </div>
                    <span className={buttonVariants({ size: "sm" })}>Start</span>
                </Link>
            )}

            <QuizSection />

            <section aria-labelledby="explore-heading" className="flex flex-col gap-4">
                <h2 id="explore-heading" className="text-xl font-semibold">
                    Explore
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {explore.map(({ label, description, icon: Icon, to }) => {
                        const content = (
                            <>
                                <div className="flex items-center justify-between">
                                    <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <Icon className="size-5" />
                                    </span>
                                    {!to && <Badge variant="secondary">Soon</Badge>}
                                </div>
                                <div>
                                    <p className="font-medium">{label}</p>
                                    <p className="text-sm text-muted-foreground">{description}</p>
                                </div>
                            </>
                        );

                        return to ? (
                            <Link
                                key={label}
                                to={to}
                                className="flex flex-col gap-3 rounded-xl border p-4 transition hover:bg-muted"
                            >
                                {content}
                            </Link>
                        ) : (
                            <div
                                key={label}
                                className="flex flex-col gap-3 rounded-xl border border-dashed p-4 opacity-70"
                            >
                                {content}
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
