"use client";

import { useState, useTransition } from "react";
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
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await toggleFollow(targetProfileId);
          setFollowing(res.following);
        })
      }
      className={cn(
        "flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition disabled:opacity-50",
        following
          ? "border border-border hover:bg-muted"
          : "bg-gradient-to-r from-primary to-accent text-black hover:opacity-90"
      )}
    >
      {following ? <UserCheck size={16} /> : <UserPlus size={16} />}
      {following ? "Mengikuti" : "Follow"}
    </button>
  );
}
