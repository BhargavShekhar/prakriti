import { Navigate } from "react-router";
import { authClient } from "../../../lib/auth-client";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, error } = authClient.useSession();

  if (isPending) {
    return (
      <p role="status" className="grid min-h-svh place-content-center text-xl font-bold">
        Opening Prakriti…
      </p>
    );
  }

  if (error) {
    return (
      <div className="grid min-h-svh place-content-center gap-3 text-center">
        <p>We couldn’t check your account. Check your connection.</p>
        <button className="font-bold text-primary" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
    );
  }

  if (!session?.user) {
    return <Navigate to={"/sign-in"} replace />;
  }

  return <div key={session.user.id}>{children}</div>;
}
