import { NavLink, Outlet, useNavigate } from "react-router";
import {
    RiBookOpenLine,
    RiCameraLine,
    RiFileEditLine,
    RiHome5Line,
    RiLeafLine,
    RiLogoutBoxRLine,
    RiMapPinLine,
    RiTrophyLine,
} from "@remixicon/react";

import { authClient } from "../lib/auth-client";
import { queryClient } from "../lib/query-client";
import { Button } from "./ui/button";
import { useSignout } from "../features/auth/hooks/use-signout";

const tabs = [
    { to: "/", label: "Home", icon: RiHome5Line, end: true },
    { to: "/observe", label: "Observe", icon: RiCameraLine, end: false },
    { to: "/journal", label: "Journal", icon: RiBookOpenLine, end: false },
    { to: "/leaderboard", label: "Ranks", icon: RiTrophyLine, end: false },
    { to: "/map", label: "Map", icon: RiMapPinLine, end: false },
];
const manageTab = { to: "/admin", label: "Manage", icon: RiFileEditLine, end: false };

export function AppShell() {
    const { data: session } = authClient.useSession();
    const navigation = session?.user.isAdmin === true ? [...tabs, manageTab] : tabs;
    const navigate = useNavigate();
    const signout = useSignout();

    function handleSignout() {
        signout.mutate(undefined, {
            onSuccess: () => { queryClient.clear(); navigate("/sign-in", { replace: true }); },
        });
    }

    return (
        <div className="flex min-h-svh flex-col bg-background">
            <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <RiLeafLine className="size-4" />
                        </span>
                        <span className="font-semibold">Prakriti</span>
                    </div>

                    <Button variant="outline" size="sm" disabled={signout.isPending} onClick={handleSignout}>
                        <RiLogoutBoxRLine />
                        {signout.isPending ? "Signing out…" : "Sign out"}
                    </Button>
                </div>
            </header>

            <main className="flex-1 pb-24">
                {signout.error && (
                    <p className="px-4 pt-3 text-sm text-destructive">{signout.error.message}</p>
                )}
                <Outlet />
            </main>

            <nav
                aria-label="Main"
                className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
            >
                <ul className="mx-auto flex max-w-lg">
                    {navigation.map(({ to, label, icon: Icon, end }) => (
                        <li key={to} className="flex-1">
                            <NavLink
                                to={to}
                                end={end}
                                className={({ isActive }) =>
                                    `flex flex-col items-center gap-1 py-2 text-xs transition ${
                                        isActive
                                            ? "font-medium text-primary"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`
                                }
                            >
                                <Icon className="size-6" />
                                {label}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}
