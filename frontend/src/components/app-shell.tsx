import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  RiBookOpenLine,
  RiCameraLine,
  RiClipboardLine,
  RiHome4Line,
  RiLogoutBoxRLine,
  RiMap2Line,
  RiTrophyLine,
} from "@remixicon/react";
import { Brand } from "./brand";
import { authClient } from "../lib/auth-client";
import { queryClient } from "../lib/query-client";
import { useSignout } from "../features/auth/hooks/use-signout";
import { useDiscoveryDraft } from "../features/observe/hooks/use-discovery";
import { useQuizDrafts } from "../features/quiz/hooks/use-quiz-drafts";

const tabs = [
  { to: "/", label: "Home", icon: RiHome4Line },
  { to: "/journal", label: "Journal", icon: RiBookOpenLine },
  { to: "/observe", label: "Observe", icon: RiCameraLine },
  { to: "/map", label: "Map", icon: RiMap2Line },
  { to: "/leaderboard", label: "Ranks", icon: RiTrophyLine },
];
const manage = { to: "/admin", label: "Manage", icon: RiClipboardLine };

export function AppShell() {
  const { data } = authClient.useSession();
  const navigation = data?.user.isAdmin ? [...tabs, manage] : tabs;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const signout = useSignout();
  const discovery = useDiscoveryDraft();
  const quizzes = useQuizDrafts();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  function handleSignout() {
    if (
      discovery.draft.photo &&
      !discovery.create.isSuccess &&
      !window.confirm("Signing out will discard your unfinished discovery. Sign out?")
    )
      return;
    signout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        navigate("/sign-in", { replace: true });
      },
    });
  }

  return (
    <>
      <header className="masthead">
        <div>
          <Link to="/" aria-label="Prakriti home">
            <Brand />
          </Link>
          <nav aria-label="Main">
            {navigation.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === "/"}>
                <Icon size={21} aria-hidden />
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            className="signout"
            disabled={signout.isPending || discovery.create.isPending}
            onClick={handleSignout}
          >
            <RiLogoutBoxRLine size={18} />
            {signout.isPending ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </header>
      <main className={pathname === "/" ? "content home" : "content"} key={pathname}>
        {signout.error && (
          <p role="alert" className="text-center text-destructive">
            {signout.error.message}
          </p>
        )}
        <Outlet context={{ ...discovery, quizzes }} />
      </main>
    </>
  );
}
