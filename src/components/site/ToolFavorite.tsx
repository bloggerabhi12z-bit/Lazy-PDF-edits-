import { useEffect } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "./AuthProvider";
import { Button } from "@/components/ui/button";
import { subscribeToExports } from "@/lib/result-store";
import { updateWorkspace, useWorkspace } from "@/lib/local-workspace";
import type { ToolMeta } from "@/lib/tools-registry";

export function FavoriteButton({
  accountId,
  tool,
  compact = false,
  saved,
}: {
  accountId: string;
  tool: ToolMeta;
  compact?: boolean;
  saved: boolean;
}) {
  const label = saved
    ? "Remove " + tool.name + " from favorites"
    : "Add " + tool.name + " to favorites";
  return (
    <Button
      variant="ghost"
      size={compact ? "icon" : "sm"}
      aria-label={label}
      title={label}
      aria-pressed={saved}
      className="h-11 min-w-11 shrink-0 rounded-full"
      onClick={() => {
        if (!updateWorkspace(accountId, { type: "favorite", slug: tool.slug, saved: !saved })) {
          toast.error("Could not save favorites. Check your browser storage settings.");
        }
      }}
    >
      <Heart
        aria-hidden="true"
        className={saved ? "fill-signal text-signal" : "text-muted-foreground"}
      />
      {!compact && <span className="hidden sm:inline">{saved ? "Saved" : "Favorite"}</span>}
    </Button>
  );
}

export function ToolFavorite({ tool }: { tool: ToolMeta }) {
  const accountId = useAuth().user?.id;
  return accountId ? <AccountTool accountId={accountId} tool={tool} /> : null;
}

function AccountTool({ accountId, tool }: { accountId: string; tool: ToolMeta }) {
  const saved = useWorkspace(accountId).favorites.includes(tool.slug);
  useEffect(() => {
    return subscribeToExports((slug) => {
      if (slug && slug !== tool.slug) return;
      if (!updateWorkspace(accountId, { type: "export", slug: tool.slug })) {
        toast.warning("This export is ready, but the browser could not save its history.");
      }
    });
  }, [accountId, tool.slug]);
  return <FavoriteButton accountId={accountId} tool={tool} saved={saved} />;
}
