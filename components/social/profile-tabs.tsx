"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { UserCircle } from "lucide-react";
import type { Profile } from "@/types/database";

interface UserComment {
  id: string;
  content: string;
  created_at: string;
  chapter_id: string | null;
  chapter_number: number | null;
}

export function ProfileTabs({
  followers,
  following,
  comments,
}: {
  followers: Profile[];
  following: Profile[];
  comments: UserComment[];
}) {
  const [tab, setTab] = useState<"followers" | "following" | "comments">("comments");

  const tabs = [
    { key: "comments" as const, label: `Komentar (${comments.length})` },
    { key: "followers" as const, label: `Pengikut (${followers.length})` },
    { key: "following" as const, label: `Mengikuti (${following.length})` },
  ];

  return (
    <div>
      <div className="mb-3 flex gap-2 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`border-b-2 px-3 py-2 text-sm ${
              tab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "comments" && (
        <div className="space-y-2">
          {comments.map((c) => (
            <Link
              key={c.id}
              href={c.chapter_number ? `/chapter/${c.chapter_number}#comment-${c.id}` : "#"}
              className="glass block rounded-lg p-3"
            >
              {c.chapter_number && (
                <span className="mb-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                  Chapter {c.chapter_number}
                </span>
              )}
              <p className="text-sm text-muted-foreground line-clamp-2 break-words">{c.content}</p>
            </Link>
          ))}
          {comments.length === 0 && <p className="text-sm text-muted-foreground">Belum ada komentar.</p>}
        </div>
      )}

      {tab === "followers" && (
        <div className="space-y-2">
          {followers.map((f) => (
            <Link key={f.id} href={`/profile/${f.username}`} className="glass flex items-center gap-3 rounded-lg p-3">
              {f.avatar_url ? (
                <div className="relative h-9 w-9 overflow-hidden rounded-full">
                  <Image src={f.avatar_url} alt="" fill className="object-cover" />
                </div>
              ) : (
                <UserCircle size={36} className="text-muted-foreground" />
              )}
              <span className="text-sm font-medium">{f.display_name ?? f.username}</span>
            </Link>
          ))}
          {followers.length === 0 && <p className="text-sm text-muted-foreground">Belum ada pengikut.</p>}
        </div>
      )}

      {tab === "following" && (
        <div className="space-y-2">
          {following.map((f) => (
            <Link key={f.id} href={`/profile/${f.username}`} className="glass flex items-center gap-3 rounded-lg p-3">
              {f.avatar_url ? (
                <div className="relative h-9 w-9 overflow-hidden rounded-full">
                  <Image src={f.avatar_url} alt="" fill className="object-cover" />
                </div>
              ) : (
                <UserCircle size={36} className="text-muted-foreground" />
              )}
              <span className="text-sm font-medium">{f.display_name ?? f.username}</span>
            </Link>
          ))}
          {following.length === 0 && <p className="text-sm text-muted-foreground">Belum mengikuti siapapun.</p>}
        </div>
      )}
    </div>
  );
}
