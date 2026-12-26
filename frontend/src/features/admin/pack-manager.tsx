import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { Button } from "../../components/ui/button";
import { request } from "../../lib/api";
import { querykey } from "../../lib/query-key";

type Pack = { id: string; name: string; createdAt: string; isPublished: boolean };

export function PackManager({ onChange }: { onChange: () => void }) {
  const client = useQueryClient();
  const [selected, setSelected] = useState<Pack | null>(null);
  const packs = useQuery({
    queryKey: [...querykey.packs.all, "admin"],
    queryFn: () => request<Pack[]>({ url: "/api/admin/packs" }),
  });
  const change = useMutation({
    mutationFn: (pack: Pack) =>
      request({
        url: "/api/admin/packs/" + encodeURIComponent(pack.id),
        method: "PATCH",
        data: { isPublished: !pack.isPublished },
      }),
    async onSuccess() {
      onChange();
      await client.invalidateQueries({ queryKey: querykey.packs.all });
      setSelected(null);
    },
  });

  function row(pack: Pack) {
    const action = pack.isPublished ? "Unpublish" : "Republish";
    return (
      <li key={pack.id} className="flex items-center justify-between gap-2 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium wrap-anywhere">{pack.name}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(pack.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          aria-label={action + " " + pack.name}
          onClick={() => {
            change.reset();
            setSelected(pack);
          }}
        >
          {action}
        </Button>
      </li>
    );
  }

  const published = packs.data?.filter((p) => p.isPublished) ?? [];
  const unpublished = packs.data?.filter((p) => !p.isPublished) ?? [];
  return (
    <aside className="grid gap-2 self-start rounded-xl bg-muted p-4">
      <h3 className="font-semibold">Published packs</h3>
      {packs.isPending && <p role="status">Loading packs…</p>}
      {packs.error && <p role="alert">{packs.error.message}</p>}
      {change.isSuccess && (
        <p role="status" className="text-sm text-primary wrap-anywhere">
          {change.variables.isPublished ? "Unpublished" : "Republished"} “{change.variables.name}”.
        </p>
      )}
      {packs.isSuccess && !published.length && <p className="text-sm">No published packs.</p>}
      <ul className="divide-y">{published.map(row)}</ul>
      {unpublished.length > 0 && (
        <details className="border-t pt-3">
          <summary className="cursor-pointer font-medium">Unpublished ({unpublished.length})</summary>
          <ul className="divide-y">{unpublished.map(row)}</ul>
        </details>
      )}
      <AlertDialog open={!!selected} onOpenChange={(open) => {
        if (!open && !change.isPending) setSelected(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="wrap-anywhere">
              {selected?.isPublished ? "Unpublish" : "Republish"} “{selected?.name}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selected?.isPublished
                ? "Students will no longer see this pack or be able to start it. Existing attempts, scores and observations will be kept. You can republish it later."
                : "All students will see this pack again. Previous scores and the one-attempt limit still apply."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {change.error && <p role="alert" className="text-destructive">{change.error.message}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={change.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant={selected?.isPublished ? "destructive" : "default"}
              disabled={change.isPending}
              onClick={() => selected && change.mutate(selected)}
            >
              {change.isPending ? "Saving…" : selected?.isPublished ? "Unpublish" : "Republish"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
