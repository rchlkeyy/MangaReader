"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { updateMangaInfo, updateMangaCover, updateMangaBanner, updateMangaBannerMobile } from "@/actions/manga";
import { uploadLoadingIcon, uploadFavicon, addMangaLink, deleteMangaLink } from "@/actions/manga-links";
import type { Manga, MangaLink } from "@/types/database";
import { CheckCircle2, Trash2, Plus } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export function MangaSettingsForm({ manga, links }: { manga: Manga; links: MangaLink[] }) {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [coverPreview, setCoverPreview] = useState(manga.cover_image_url);
  const [bannerPreview, setBannerPreview] = useState(manga.banner_image_url);
  const [bannerMobilePreview, setBannerMobilePreview] = useState(manga.banner_mobile_url);
  const [iconPreview, setIconPreview] = useState(manga.loading_icon_url);
  const [faviconPreview, setFaviconPreview] = useState(manga.favicon_url);
  const [linkList, setLinkList] = useState(links);
  const [newLabel, setNewLabel] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newIcon, setNewIcon] = useState("music");

  return (
    <div className="space-y-6">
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
                startTransition(async () => {
                  await updateMangaCover(manga.id, file);
                });
              }}
              className="text-sm"
            />
          </div>

          <div className="glass rounded-lg p-4">
            <label className="mb-2 block text-sm text-muted-foreground">Banner Image (Desktop)</label>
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
                startTransition(async () => {
                  await updateMangaBanner(manga.id, file);
                });
              }}
              className="text-sm"
            />
          </div>

          <div className="glass rounded-lg p-4">
            <label className="mb-2 block text-sm text-muted-foreground">Banner Image (Mobile)</label>
            {bannerMobilePreview && (
              <div className="relative mb-2 h-32 w-full overflow-hidden rounded-md">
                <Image src={bannerMobilePreview} alt="banner mobile" fill className="object-cover" />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setBannerMobilePreview(URL.createObjectURL(file));
                startTransition(async () => {
                  await updateMangaBannerMobile(manga.id, file);
                });
              }}
              className="text-sm"
            />
            <p className="mt-1 text-xs text-muted-foreground">Disarankan rasio potret/persegi, misal 4:5, biar gak kepotong di HP.</p>
          </div>

          <div className="glass rounded-lg p-4">
            <label className="mb-2 block text-sm text-muted-foreground">Icon Loading Custom</label>
            <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-md border border-dashed border-border">
              {iconPreview ? <Spinner size={32} /> : <span className="text-xs text-muted-foreground">Belum ada</span>}
            </div>
            <input
              type="file"
              accept="image/png,image/webp,image/svg+xml"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setIconPreview(URL.createObjectURL(file));
                startTransition(async () => {
                  await uploadLoadingIcon(manga.id, file);
                });
              }}
              className="text-sm"
            />
            <p className="mt-1 text-xs text-muted-foreground">Muncul kecil di pojok saat halaman loading.</p>
          </div>

          <div className="glass rounded-lg p-4">
            <label className="mb-2 block text-sm text-muted-foreground">Favicon (icon tab browser & Google)</label>
            <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-md border border-dashed border-border overflow-hidden">
              {faviconPreview ? (
                <img src={faviconPreview} alt="favicon" className="h-8 w-8 object-contain" />
              ) : (
                <span className="text-xs text-muted-foreground">Belum ada</span>
              )}
            </div>
            <input
              type="file"
              accept="image/png,image/x-icon,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setFaviconPreview(URL.createObjectURL(file));
                startTransition(async () => {
                  await uploadFavicon(manga.id, file);
                });
              }}
              className="text-sm"
            />
            <p className="mt-1 text-xs text-muted-foreground">Idealnya persegi (misal 512x512px), format PNG.</p>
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
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm text-muted-foreground">Judul untuk Google (SEO Title)</label>
            <input name="seoTitle" defaultValue={manga.seo_title ?? ""} placeholder={`${manga.title} Sub Indo`} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            <p className="mt-1 text-xs text-muted-foreground">Kosongkan buat pakai Judul biasa. Ini yang muncul di hasil pencarian Google.</p>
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
          className="flex items-center gap-2 rounded-md bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {saved && <CheckCircle2 size={16} />}
          {saved ? "Tersimpan" : "Simpan Perubahan"}
        </button>
      </form>

      <div className="glass rounded-lg p-4">
        <h3 className="mb-3 font-semibold">Tombol Custom (Spotify, Sosmed, Trailer, dll)</h3>
        <div className="space-y-2">
          {linkList.map((link) => (
            <div key={link.id} className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
              <span>
                {link.label} — <span className="text-muted-foreground">{link.url}</span>
              </span>
              <button
                onClick={() =>
                  startTransition(async () => {
                    await deleteMangaLink(link.id);
                    setLinkList((prev) => prev.filter((l) => l.id !== link.id));
                  })
                }
              >
                <Trash2 size={15} className="text-red-500" />
              </button>
            </div>
          ))}
          {linkList.length === 0 && <p className="text-sm text-muted-foreground">Belum ada tombol custom.</p>}
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-4">
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Label (misal: Spotify)"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm sm:col-span-1"
          />
          <input
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-md border border-border bg-background px-3 py-2 text-sm sm:col-span-2"
          />
          <select
            value={newIcon}
            onChange={(e) => setNewIcon(e.target.value)}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="music">Musik</option>
            <option value="share2">Sosmed</option>
            <option value="video">Trailer</option>
            <option value="link">Lainnya</option>
          </select>
        </div>
        <button
          disabled={pending || !newLabel.trim() || !newUrl.trim()}
          onClick={() =>
            startTransition(async () => {
              await addMangaLink(manga.id, newLabel, newUrl, newIcon);
              setLinkList((prev) => [...prev, { id: crypto.randomUUID(), manga_id: manga.id, label: newLabel, url: newUrl, icon: newIcon, sort_order: prev.length, created_at: new Date().toISOString() }]);
              setNewLabel("");
              setNewUrl("");
            })
          }
          className="mt-2 flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50"
        >
          <Plus size={14} /> Tambah Tombol
        </button>
      </div>
    </div>
  );
}
