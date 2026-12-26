import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { BookOpen, Camera, ClipboardList, House, LogOut, Map, Trophy } from "lucide-react";
import { Brand } from "./brand";
import { authClient } from "../lib/auth-client";
import { queryClient } from "../lib/query-client";
import { useSignout } from "../features/auth/hooks/use-signout";
import { useDiscoveryDraft } from "../features/observe/hooks/use-discovery";

const tabs = [
  { to: "/", label: "Home", icon: House },
  { to: "/journal", label: "Journal", icon: BookOpen },
  { to: "/observe", label: "Observe", icon: Camera },
  { to: "/map", label: "Map", icon: Map },
  { to: "/leaderboard", label: "Ranks", icon: Trophy },
];
const manage = { to: "/admin", label: "Manage", icon: ClipboardList };

export function AppShell() {
  const { data } = authClient.useSession();
  const navigation = data?.user.isAdmin ? [...tabs, manage] : tabs;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const signout = useSignout();
  const discovery = useDiscoveryDraft();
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
                <Icon size={21} strokeWidth={2.3} />
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            className="signout"
            disabled={signout.isPending || discovery.create.isPending}
            onClick={handleSignout}
          >
            <LogOut size={18} />
            {signout.isPending ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </header>
      <main className="content" key={pathname}>
        {signout.error && (
          <p role="alert" className="text-center text-destructive">
            {signout.error.message}
          </p>
        )}
        <Outlet context={discovery} />
      </main>
    </>
  );
}
