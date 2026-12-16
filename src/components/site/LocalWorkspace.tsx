import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, Laptop, Pause, Play, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { FavoriteButton } from "./ToolFavorite";
import { HISTORY_LIMIT, updateWorkspace, useWorkspace } from "@/lib/local-workspace";
import { TOOLS, getTool, type ToolMeta } from "@/lib/tools-registry";
import type { Account } from "@/lib/firebase-auth";

const available = TOOLS.filter((tool) => tool.status === "ready").sort((a, b) =>
  a.name.localeCompare(b.name),
);
const suggested = ["merge", "compress", "edit", "jpg-to-pdf"];

function ToolIcon({ tool }: { tool: ToolMeta }) {
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-ink ${tool.accentClass}`}
    >
      <tool.icon className="size-5" aria-hidden="true" />
    </span>
  );
}

function ManageFavorites({ accountId, favorites }: { accountId: string; favorites: string[] }) {
  const [search, setSearch] = useState("");
  const matches = available.filter((tool) =>
    tool.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <Dialog onOpenChange={() => setSearch("")}>
      <DialogTrigger asChild>
        <Button variant="outline" className="min-h-11 rounded-full">
          <Plus aria-hidden="true" />
          Choose tools
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-1.5rem)] max-h-[90dvh] overflow-y-auto gap-3 rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle>Choose favorite tools</DialogTitle>
          <DialogDescription>Select a heart to add or remove a shortcut.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute top-3 left-3 size-4 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search tools"
            placeholder="Search tools"
            className="h-10 pl-9"
          />
        </div>
        <ul className="max-h-[52dvh] divide-y divide-border overflow-y-auto overscroll-contain">
          {matches.map((tool) => (
            <li key={tool.slug} className="flex items-center gap-3 py-2">
              <ToolIcon tool={tool} />
              <span className="flex-1 text-sm font-medium">{tool.name}</span>
              <FavoriteButton
                saved={favorites.includes(tool.slug)}
                tool={tool}
                accountId={accountId}
                compact
              />
            </li>
          ))}
          {!matches.length && (
            <li className="py-6 text-center text-sm text-muted-foreground">
              No tools match your search.
            </li>
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

export function LocalWorkspace({ user }: { user: Account }) {
  const { favorites, exports: history, paused, blocked } = useWorkspace(user.id);
  const [limit, setLimit] = useState(5);
  const shortcuts = (favorites.length ? favorites : suggested)
    .map(getTool)
    .filter((tool): tool is ToolMeta => tool?.status === "ready");
  function change(next: { type: "clear" } | { type: "pause"; paused: boolean }) {
    if (!updateWorkspace(user.id, next)) {
      toast.error("Could not save changes. Check your browser storage settings.");
    } else if (next.type === "clear") {
      setLimit(5);
      toast.success("Export history cleared.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Your workspace</h1>
          <p className="mt-2 break-all text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Button asChild className="min-h-11 rounded-full px-5">
          <Link to="/tools">
            Browse PDF tools <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
      {blocked && (
        <p role="alert" className="mt-5 rounded-xl bg-secondary p-4 text-sm">
          Browser storage is blocked. You can still open tools, but changes cannot be saved.
        </p>
      )}
      <section aria-label="Favorite tools" className="mt-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl">Favorite tools</h2>
          <ManageFavorites accountId={user.id} favorites={favorites} />
        </div>
        {!favorites.length && (
          <p className="mt-1 text-sm text-muted-foreground">
            Start with these popular tools. Select a heart to save a favorite.
          </p>
        )}
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shortcuts.map((tool) => (
            <li
              key={tool.slug}
              className="flex items-center gap-1 rounded-2xl border border-border bg-card p-2 shadow-sm transition-colors hover:border-foreground/30"
            >
              <Link
                to="/$slug"
                params={{ slug: tool.seoSlug }}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ToolIcon tool={tool} />
                {tool.name}
              </Link>
              <FavoriteButton
                saved={favorites.includes(tool.slug)}
                tool={tool}
                accountId={user.id}
                compact
              />
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-label="Export history"
        className="mt-8 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl">Export history</h2>
            <p role="status" className="mt-1 text-sm text-muted-foreground">
              {paused
                ? "History is paused. New exports won’t be added."
                : "Your last " + HISTORY_LIMIT + " exports in this browser."}
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={blocked}
              className="min-h-11 rounded-full"
              onClick={() => change({ type: "pause", paused: !paused })}
            >
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              {paused ? "Resume history" : "Pause history"}
            </Button>
            {history.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="min-h-11 rounded-full">
                    <Trash2 aria-hidden="true" />
                    Clear history
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear export history?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes this account’s export list from this browser. Favorites and
                      downloaded files will stay in place.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => change({ type: "clear" })}>
                      Clear history
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
        {history.length ? (
          <ul className="mt-5 divide-y divide-border border-t border-border">
            {history.slice(0, limit).map(({ slug, at }, index) => {
              const tool = getTool(slug);
              if (!tool) return null;
              const when = new Date(at);
              return (
                <li key={at + "-" + index} className="flex items-center gap-3 py-3">
                  <ToolIcon tool={tool} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold">{tool.name}</div>
                    <time dateTime={when.toISOString()} className="text-xs text-muted-foreground">
                      {when.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </div>
                  <Link
                    to="/$slug"
                    params={{ slug: tool.seoSlug }}
                    aria-label={"Open " + tool.name}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    Open tool <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl bg-secondary/50 px-4 py-9 text-center">
            <Clock3 aria-hidden="true" className="mx-auto size-6 text-muted-foreground" />
            <p className="mt-3 font-semibold">No exports yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {paused
                ? "Resume history to record future exports."
                : "Export a file to see the tool and time here."}
            </p>
          </div>
        )}
        {history.length > limit && (
          <Button
            variant="outline"
            className="mt-3 min-h-11 w-full"
            onClick={() => setLimit(limit + 10)}
          >
            Show more exports
          </Button>
        )}
      </section>
      <div className="mt-5 flex items-start gap-3 px-1 text-sm leading-relaxed text-muted-foreground">
        <Laptop aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <p>
          <strong className="font-medium text-foreground">On this browser only.</strong> Favorites
          and history stay here when you sign out. History saves only tool names and times. Your
          files and filenames stay out of this list.
        </p>
      </div>
    </div>
  );
}
