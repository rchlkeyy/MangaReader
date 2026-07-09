"use client";

import { useState, useTransition } from "react";
import { publishChapter, deleteChapter, updateChapter } from "@/actions/chapters";
import { Pencil, Trash2, Eye, EyeOff, Check, X, Images } from "lucide-react";
import Link from "next/link";
import type { Chapter } from "@/types/database";

export function AdminChapterRow({ chapter }: { chapter: Chapter }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(chapter.title ?? "");
  const [number, setNumber] = useState(String(chapter.chapter_number));
  const [pending, startTransition] = useTransition();
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  return (
    <div className="glass flex items-center justify-between rounded-lg p-3">
      {editing ? (
        <div className="flex flex-1 items-center gap-2">
          <input
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className="w-20 rounded-md border border-border bg-background px-2 py-1 text-sm"
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 rounded-md border border-border bg-background px-2 py-1 text-sm"
          />
          <button
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                try {
                  await updateChapter(chapter.id, { chapterNumber: parseFloat(number), title });
                  setEditing(false);
                } catch (err) {
                  alert(
                    err instanceof Error && err.message.includes("duplicate")
                      ? `Chapter nomor ${number} sudah dipakai chapter lain.`
                      : "Gagal menyimpan perubahan."
                  );
                }
              })
            }
          >
            <Check size={16} className="text-green-500" />
          </button>
          <button onClick={() => setEditing(false)}>
            <X size={16} className="text-muted-foreground" />
          </button>
        </div>
      ) : (
        <div>
          <p className="font-medium">
            Chapter {chapter.chapter_number} {chapter.title}
          </p>
          <p className="text-xs text-muted-foreground">
            {chapter.is_published ? "Published" : "Draft"} · {chapter.views} views
          </p>
        </div>
      )}

      {!editing && (
        <div className="flex items-center gap-3">
          <button
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await publishChapter(chapter.id, !chapter.is_published);
              })
            }
            title={chapter.is_published ? "Sembunyikan" : "Publikasikan"}
          >
            {chapter.is_published ? <EyeOff size={16} /> : <Eye size={16} className="text-primary" />}
          </button>
          <button onClick={() => setEditing(true)}>
            <Pencil size={16} />
          </button>
          <Link href={`/admin/chapters/${chapter.id}/edit`} title="Kelola Halaman">
            <Images size={16} />
          </Link>
          <button
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                if (confirm(`Hapus Chapter ${chapter.chapter_number}? Ini tidak bisa dibatalkan.`)) {
                  await deleteChapter(chapter.id);
                  setHidden(true);
                }
              })
            }
          >
            <Trash2 size={16} className="text-red-500" />
          </button>
        </div>
      )}
    </div>
  );
}
