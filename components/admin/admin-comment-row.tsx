"use client";

import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

export function AdminCommentRow({ comment }: { comment: any }) {
  const [hidden, setHidden] = useState(false);
  const [pending, startTransition] = useTransition();
  const supabase = createClient();

  if (hidden) return null;

  return (
    <div className="glass flex items-center justify-between rounded-lg p-3">
      <div>
        <p className="text-sm">
          <span className="font-medium">{comment.author?.username}: </span>
          {comment.content}
        </p>
      </div>
      <button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            // admin moderation delete bypasses "own comment" RLS via admin policy
            await supabase.from("comments").update({ is_deleted: true, content: "[dihapus oleh admin]" }).eq("id", comment.id);
            setHidden(true);
          })
        }
      >
        <Trash2 size={16} className="text-red-500" />
      </button>
    </div>
  );
}
