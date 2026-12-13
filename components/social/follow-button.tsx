"use client";

import { useState } from "react";
import { toggleFollow } from "@/actions/social";
import { UserPlus, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function FollowButton({
  targetProfileId,
  initialFollowing,
}: {
  targetProfileId: string;
  initialFollowing: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);
    const prev = following;
    setFollowing(!prev);
    try {
      const res = await toggleFollow(targetProfileId);
      setFollowing(res.following);
    } catch (err) {
      setFollowing(prev);
      if (err instanceof Error) alert(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition active:scale-95",
        following
          ? "border border-border hover:bg-muted"
          : "bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90"
      )}
    >
      {following ? <UserCheck size={16} /> : <UserPlus size={16} />}
      {following ? "Mengikuti" : "Follow"}
    </button>
  );
}
