"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { updateMangaInfo, updateMangaCover, updateMangaBanner } from "@/actions/manga";
import type { Manga } from "@/types/database";
import { CheckCircle2 } from "lucide-react";

export function MangaSettingsForm({ manga }: { manga: Manga }) {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [coverPreview, setCoverPreview] = useState(manga.cover_image_url);
  const [bannerPreview, setBannerPreview] = useState(manga.banner_image_url);

  return (
    <form
      action={(formData) =>
        startTransition(async () => {
          await updateMangaInfo(manga.id, formData);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        })
      }
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass rounded-lg p-4">
          <label className="mb-2 block text-sm text-muted-foreground">Cover Image</label>
          {coverPreview && (
            <div className="relative mb-2 h-40 w-28 overflow-hidden rounded-md">
              <Image src={coverPreview} alt="cover" fill className="object-cover" />
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setCoverPreview(URL.createObjectURL(file));
              startTransition(() => updateMangaCover(manga.id, file));
            }}
            className="text-sm"
          />
        </div>

        <div className="glass rounded-lg p-4">
          <label className="mb-2 block text-sm text-muted-foreground">Banner Image</label>
          {bannerPreview && (
            <div className="relative mb-2 h-24 w-full overflow-hidden rounded-md">
              <Image src={bannerPreview} alt="banner" fill className="object-cover" />
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setBannerPreview(URL.createObjectURL(file));
              startTransition(() => updateMangaBanner(manga.id, file));
            }}
            className="text-sm"
          />
        </div>
      </div>

      <div className="glass grid gap-4 rounded-lg p-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Judul</label>
          <input name="title" defaultValue={manga.title} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Judul Alternatif</label>
          <input name="alternativeTitle" defaultValue={manga.alternative_title ?? ""} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Author</label>
          <input name="author" defaultValue={manga.author ?? ""} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Artist</label>
          <input name="artist" defaultValue={manga.artist ?? ""} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Status</label>
          <select name="status" defaultValue={manga.status} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="hiatus">Hiatus</option>
            <option value="dropped">Dropped</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Genre (pisahkan koma)</label>
          <input name="genres" defaultValue={manga.genres.join(", ")} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm text-muted-foreground">Deskripsi</label>
          <textarea name="description" defaultValue={manga.description ?? ""} rows={4} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex items-center gap-2 rounded-md bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {saved && <CheckCircle2 size={16} />}
        {saved ? "Tersimpan" : "Simpan Perubahan"}
      </button>
    </form>
  );
}
