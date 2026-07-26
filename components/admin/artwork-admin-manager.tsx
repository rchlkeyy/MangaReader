"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { uploadArtwork, deleteArtwork, getArtworks } from "@/actions/artworks";
import { UploadCloud, Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import type { Artwork } from "@/types/database";

export function ArtworkAdminManager({ mangaId, initialArtworks }: { mangaId: string; initialArtworks: Artwork[] }) {
  const [artworks, setArtworks] = useState(initialArtworks);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleUpload = (file: File) => {
    setError(null);
    startTransition(async () => {
      try {
        await uploadArtwork(mangaId, file, title, description);
        setArtworks(await getArtworks(mangaId));
        setTitle("");
        setDescription("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload gagal");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="glass space-y-3 rounded-lg p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul artwork (opsional)"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi singkat (opsional)"
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border py-10 text-center hover:bg-muted">
          {pending ? <Spinner size={28} /> : <UploadCloud size={28} className="text-primary" />}
          <span className="text-sm">{pending ? "Mengupload..." : "Klik atau drag & drop artwork di sini"}</span>
          <span className="text-xs text-muted-foreground">webp, png, jpg, jpeg</span>
          <input
            type="file"
            accept="image/webp,image/png,image/jpeg"
            className="hidden"
            disabled={pending}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
          />
        </label>

        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {artworks.map((art) => (
          <div key={art.id} className="glass rounded-lg p-2">
            <div className="relative mb-2 aspect-square overflow-hidden rounded-md">
              <Image src={art.image_url} alt={art.title ?? "Artwork"} fill className="object-cover" unoptimized />
            </div>
            {art.title && <p className="truncate text-xs">{art.title}</p>}
            <button
              onClick={() =>
                startTransition(async () => {
                  if (!confirm("Hapus artwork ini?")) return;
                  await deleteArtwork(art.id);
                  setArtworks((prev) => prev.filter((a) => a.id !== art.id));
                })
              }
              className="mt-1 flex w-full items-center justify-center gap-1 rounded-md border border-border py-1 text-xs text-red-500 hover:bg-muted"
            >
              <Trash2 size={12} /> Hapus
            </button>
          </div>
        ))}
        {artworks.length === 0 && <p className="col-span-full text-sm text-muted-foreground">Belum ada artwork.</p>}
      </div>
    </div>
  );
}
