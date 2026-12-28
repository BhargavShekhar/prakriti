import { useState } from "react";
import { Circle, CircleMarker, MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../../lib/auth-client";
import { request } from "../../lib/api";
import { Button } from "../../components/ui/button";
import { QuizEditor } from "./quiz-editor";
import type { Observation } from "../observe/types";

interface Profile {
  name: string;
  school: string | null;
  grade: string | null;
  username: string | null;
}

interface LocationReading {
  lat: number | null;
  lng: number | null;
  accuracyM: number | null;
}

function ResearchLocation({ value }: { value: LocationReading }) {
  const [visible, setVisible] = useState(false);
  const { lat, lng, accuracyM } = value;
  if (lat == null || lng == null) return <p className="text-muted-foreground">No location shared</p>;
  const point: [number, number] = [lat, lng];
  return (
    <div className="grid gap-2">
      <button
        type="button"
        className="w-fit text-primary underline cursor-pointer"
        aria-expanded={visible}
        onClick={() => setVisible(!visible)}
      >
        {visible ? "Close map" : "View research location"} ·{" "}
        {accuracyM == null ? "Accuracy unknown" : "±" + accuracyM + " m"}
      </button>
      {visible && (
        <>
          <p>
            Submitted GPS · {lat}, {lng}
          </p>
          <div className="relative isolate h-64 overflow-hidden rounded-lg">
            <MapContainer center={point} zoom={16} maxZoom={19} className="h-full w-full">
              <TileLayer
                maxNativeZoom={14}
                maxZoom={19}
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {accuracyM != null && (
                <Circle center={point} radius={accuracyM} pathOptions={{ color: "#05786c", weight: 2 }} />
              )}
              <CircleMarker
                center={point}
                radius={5}
                pathOptions={{ color: "#fff", fillColor: "#015048", fillOpacity: 1 }}
              />
            </MapContainer>
          </div>
          <p className="text-muted-foreground">
            Only researchers see this pin. The circle shows the reported accuracy, when available.
          </p>
        </>
      )}
    </div>
  );
}

interface Student extends Profile {
  id: string;
  createdAt: string;
  _count: { observations: number; checkIns: number };
  quizAttempts: (LocationReading & { pack: { name: string }; score: number; finishedAt: string | null })[];
}

interface Submission extends Observation, LocationReading {
  user: Profile;
  category: string;
  isRare: boolean;
  reviewedAt: string | null;
}

function Identity({ user }: { user: Profile }) {
  return (
    <div>
      <h3 className="font-semibold">
        {user.name} {user.username && <span className="text-primary">@{user.username}</span>}
      </h3>
      <p className="text-sm">
        {[user.school, user.grade && "Class " + user.grade].filter(Boolean).join(" · ")}
      </p>
    </div>
  );
}

function Review({ row }: { row: Submission }) {
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: (isRare: boolean) =>
      request({ url: "/api/admin/observations/" + row.id, method: "PATCH", data: { isRare } }),
    async onSuccess() {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["admin", "observations"] }),
        client.invalidateQueries({ queryKey: ["map"] }),
      ]);
    },
  });
  return (
    <article className="grid gap-5 border-b py-5 sm:grid-cols-[14rem_minmax(0,1fr)]">
      <a href={row.imageUrl} target="_blank" rel="noreferrer">
        <img
          className="w-full rounded-lg object-contain max-h-80"
          loading="lazy"
          src={row.imageUrl}
          alt={row.nameGuess || row.category}
        />
      </a>
      <div className="grid gap-2 text-sm">
        <Identity user={row.user} />
        <p>
          {row.pack.name} · {new Date(row.createdAt).toLocaleString()}
        </p>
        <p className="font-semibold">
          {row.nameGuess || "Unidentified"} · {row.category} · {row.photoType}
        </p>
        <p>
          {[row.spot, row.elevationM != null && row.elevationM + " m", row.waterLevel]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {row.wonder && <blockquote>{row.wonder}</blockquote>}
        <ResearchLocation value={row} />
        <p className="font-semibold text-primary">
          {row.reviewedAt ? "Reviewed" : "Awaiting review"}
          {row.isRare && " · Rare, hidden from map"}
        </p>
        <div className="flex flex-wrap gap-2">
          {(!row.reviewedAt || row.isRare) && (
            <Button disabled={save.isPending} onClick={() => {
              if (row.isRare && !window.confirm(
                "Clear the rare flag for " + (row.nameGuess || row.category) + " in " + row.pack.name +
                " (" + new Date(row.createdAt).toLocaleDateString() + ")?\n\n" +
                "Its area may appear on the shared Discovery map again. Cancel to keep it hidden."
              )) return;
              save.mutate(false);
            }}>
              {row.isRare ? "Clear rare flag" : "Mark reviewed"}
            </Button>
          )}
          {!row.isRare && (
            <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate(true)}>
              Mark rare & hide from map
            </Button>
          )}
        </div>
        {save.error && <p role="alert">{save.error.message}</p>}
      </div>
    </article>
  );
}

function Records({ kind }: { kind: "students" | "observations" }) {
  const [page, setPage] = useState(1);
  const records = useQuery({
    queryKey: ["admin", kind, page],
    gcTime: 0,
    staleTime: 0,
    queryFn: () => request<(Student | Submission)[]>({ url: "/api/admin/" + kind, params: { page } }),
  });
  return (
    <div className="grid gap-4 wrap-anywhere">
      {records.isPending && <p>Loading…</p>}
      {records.error && <p role="alert">{records.error.message}</p>}
      {records.data?.length === 0 && <p>No {kind} on this page.</p>}
      {records.data?.map((row) =>
        "imageUrl" in row ? (
          <Review key={row.id} row={row} />
        ) : (
          <article key={row.id} className="grid gap-2 border-b py-4">
            <Identity user={row} />
            <p className="text-sm">
              Joined {new Date(row.createdAt).toLocaleDateString()} · {row._count.observations} observations ·{" "}
              {row._count.checkIns} check-ins
            </p>
            {row.quizAttempts.map((a, i) => (
              <div key={i} className="text-sm">
                {a.pack.name} · {a.finishedAt ? a.score + " points" : "In progress"}
                {a.lat != null && <ResearchLocation value={a} />}
              </div>
            ))}
          </article>
        ),
      )}
      <div className="flex items-center justify-between">
        <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        Page {page}
        <Button variant="outline" disabled={records.data?.length !== 25} onClick={() => setPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}

export function AdminPage() {
  const { data, refetch, isRefetching } = authClient.useSession();
  const [tab, setTab] = useState<"quizzes" | "students" | "observations">("quizzes");
  if (data?.user.isAdmin !== true) {
    const account = data?.user.username ? "@" + data.user.username : data?.user.email;
    return (
      <section className="mx-auto mt-8 grid max-w-md gap-4 rounded-xl border p-6">
        <h1 className="text-xl font-semibold">Admin access required</h1>
        <p className="wrap-anywhere">
          You’re signed in as <strong>{account}</strong>. This account doesn’t have admin access.
        </p>
        <p className="text-sm text-muted-foreground">
          To switch accounts, sign out and choose the Google account with admin access.
          If your access just changed, check again.
        </p>
        <Button disabled={isRefetching} onClick={() => refetch({ query: { disableCookieCache: true } })}>
          {isRefetching ? "Checking…" : "Check access again"}
        </Button>
      </section>
    );
  }
  return (
    <section className="research mx-auto grid max-w-6xl gap-7">
      <h1>Research desk</h1>
      <div className="flex flex-wrap gap-1 border-b pb-3">
        {(["quizzes", "students", "observations"] as const).map((t) => (
          <Button
            key={t}
            aria-pressed={tab === t}
            className="px-1.5 text-[13px] sm:px-5 sm:text-base"
            variant={t === tab ? "default" : "ghost"}
            onClick={() => setTab(t)}
          >
            {{ quizzes: "Create quiz", students: "Students", observations: "Observations" }[t]}
          </Button>
        ))}
      </div>
      <div hidden={tab !== "quizzes"}>
        <QuizEditor />
      </div>
      {tab !== "quizzes" && <Records kind={tab} key={tab} />}
    </section>
  );
}
