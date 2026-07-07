"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { AdminCommentRow } from "@/components/admin/admin-comment-row";

export function AdminCommentsClient({ comments, reports }: { comments: any[]; reports: any[] }) {
  const [query, setQuery] = useState("");
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const filtered = comments.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.content?.toLowerCase().includes(q) ||
      c.author?.username?.toLowerCase().includes(q) ||
      c.author?.display_name?.toLowerCase().includes(q)
    );
  });

  const jumpTo = (commentId: string) => {
    const el = document.getElementById(`comment-${commentId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightId(commentId);
      setTimeout(() => setHighlightId(null), 2000);
    } else {
      alert("Komentar ini mungkin sudah dihapus.");
    }
  };

  return (
    <div>
      {reports.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 font-semibold text-red-500">Laporan Tertunda ({reports.length})</h2>
          <div className="space-y-2">
            {reports.map((r: any) => (
              <button
                key={r.id}
                onClick={() => jumpTo(r.comment_id)}
                className="glass block w-full rounded-lg p-3 text-left transition hover:bg-muted"
              >
                <p className="text-sm">
                  <span className="font-medium">{r.comment?.author?.display_name ?? r.comment?.author?.username}: </span>
                  {r.comment?.content ?? "(komentar sudah dihapus)"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Alasan: {r.reason} · klik untuk lihat komentar</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">Semua Komentar</h2>
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari komentar/username..."
            className="rounded-md border border-border bg-background py-1.5 pl-8 pr-3 text-sm outline-none"
          />
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((c: any) => (
          <div key={c.id} id={`comment-${c.id}`} className={highlightId === c.id ? "ring-2 ring-primary rounded-lg" : ""}>
            <AdminCommentRow comment={c} />
          </div>
        ))}
        {filtered.length === 0 && <p className="text-sm text-muted-foreground">Tidak ada komentar yang cocok.</p>}
      </div>
    </div>
  );
}
