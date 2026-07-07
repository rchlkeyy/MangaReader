"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { replacePageImage, deletePageImage, reorderPages, appendChapterPages } from "@/actions/chapters";
import { ArrowUp, ArrowDown, Trash2, RefreshCw, Plus } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import type { Page } from "@/types/database";

export function ChapterPagesManager({ chapterId, initialPages }: { chapterId: string; initialPages: Page[] }) {
  const [pages, setPages] = useState(initialPages);
  const [pending, startTransition] = useTransition();
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const move = (index: number, dir: -1 | 1) => {
    setPages((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      const a = next[index]!;
      const b = next[target]!;
      next[index] = b;
      next[target] = a;
      startTransition(async () => {
        await reorderPages(chapterId, next.map((p) => p.id));
      });
      return next;
    });
  };

  const handleReplace = (pageId: string, file: File) => {
    setReplacingId(pageId);
    startTransition(async () => {
      const url = await replacePageImage(pageId, file);
      setPages((prev) => prev.map((p) => (p.id === pageId ? { ...p, image_url: url } : p)));
      setReplacingId(null);
    });
  };

  const handleDelete = (pageId: string) => {
    if (!confirm("Hapus halaman ini secara permanen?")) return;
    startTransition(async () => {
      await deletePageImage(pageId);
      setPages((prev) => prev.filter((p) => p.id !== pageId));
    });
  };

  const handleAppend = (files: FileList) => {
    startTransition(async () => {
      const uploaded = await appendChapterPages(chapterId, Array.from(files));
      const newPages: Page[] = uploaded.map((u, i) => ({
        id: `temp-${Date.now()}-${i}`,
        chapter_id: chapterId,
        page_number: u.page_number,
        image_url: u.image_url,
        width: null,
        height: null,
        created_at: new Date().toISOString(),
      }));
      setPages((prev) => [...prev, ...newPages]);
    });
  };

  return (
    <div>
      <label className="mb-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border py-4 text-sm hover:bg-muted">
        <Plus size={16} /> Upload Halaman Baru (ditambahkan di akhir)
        <input
          type="file"
          multiple
          accept="image/webp,image/png,image/jpeg"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) handleAppend(e.target.files);
          }}
        />
      </label>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {pages.map((page, i) => (
        <div key={page.id} className="glass rounded-lg p-2">
          <div className="relative mb-2 aspect-[2/3] overflow-hidden rounded-md bg-muted">
            <Image src={page.image_url} alt={`Halaman ${page.page_number}`} fill className="object-cover" />
            {replacingId === page.id && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Spinner size={28} />
              </div>
            )}
            <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white">
              {page.page_number}
            </span>
          </div>

          <label className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border border-border py-1.5 text-xs hover:bg-muted">
            <RefreshCw size={12} /> Ganti Gambar
            <input
              type="file"
              accept="image/webp,image/png,image/jpeg"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleReplace(page.id, file);
              }}
            />
          </label>

          <div className="mt-1 flex items-center justify-between">
            <button disabled={pending} onClick={() => move(i, -1)}>
              <ArrowUp size={14} className={i === 0 ? "opacity-30" : ""} />
            </button>
            <button disabled={pending} onClick={() => move(i, 1)}>
              <ArrowDown size={14} className={i === pages.length - 1 ? "opacity-30" : ""} />
            </button>
            <button disabled={pending} onClick={() => handleDelete(page.id)}>
              <Trash2 size={14} className="text-red-500" />
            </button>
          </div>
        </div>
      ))}
      {pages.length === 0 && <p className="col-span-full text-sm text-muted-foreground">Belum ada halaman.</p>}
      </div>
    </div>
  );
}
