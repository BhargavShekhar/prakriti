import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { AppShell } from "./components/app-shell";
import { Dashboard } from "./features/dashboard/components/dashboard";
import { AuthGuard } from "./features/auth/componets/auth-guard";
import { SigninForm } from "./features/auth/componets/sign-in";
import { SignupForm } from "./features/auth/componets/sign-up";
import { QuizPage } from "./features/quiz/pages/quiz-page";
import { LeaderboardPage } from "./features/leaderboard/pages/leaderboard-page";
import { ObservePage } from "./features/observe/pages/observe-page";
import { JournalPage } from "./features/observe/pages/journal-page";
import { CheckInPage } from "./features/checkin/pages/check-in-page";
import { GameLoading } from "./features/GameLoading";
const EchoesPage = lazy(() => import("./features/echoes/EchoesPage"));
const GangaPage = lazy(() => import("./features/ganga/GangaPage"));
const AdminPage = lazy(() => import("./features/admin/admin-page").then((m) => ({ default: m.AdminPage })));
const MapPage = lazy(() => import("./features/map/pages/map-page").then((m) => ({ default: m.MapPage })));

function App() {
  return (
    <Routes>
      <Route
        element={
          <AuthGuard>
            <AppShell />
          </AuthGuard>
        }
      >
        <Route
          path="/echoes"
          element={
            <Suspense fallback={<GameLoading />}>
              <EchoesPage />
            </Suspense>
          }
        />
        <Route path="/" element={<Dashboard />} />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<p role="status">Loading…</p>}>
              <AdminPage />
            </Suspense>
          }
        />
        <Route
          path="/save-the-ganga"
          element={
            <Suspense fallback={<GameLoading river />}>
              <GangaPage />
            </Suspense>
          }
        />
        <Route path="/observe" element={<ObservePage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/quiz/:attemptId" element={<QuizPage />} />
        <Route path="/check-in" element={<CheckInPage />} />
        <Route
          path="/map"
          element={
            <Suspense fallback={<p role="status">Loading…</p>}>
              <MapPage />
            </Suspense>
          }
        />
      </Route>

      <Route path="/sign-in" element={<SigninForm />} />
      <Route path="/sign-up" element={<SignupForm />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
