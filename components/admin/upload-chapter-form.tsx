"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { createChapter, savePageRecords, publishChapter } from "@/actions/chapters";
import { uploadChapterPagesDirect } from "@/lib/utils/direct-upload";
import {
  UploadCloud,
  X,
  GripVertical,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils/cn";

interface StagedFile {
  id: string;
  file: File;
  previewUrl: string;
}

type Status = "idle" | "creating" | "uploading" | "done" | "error";

export function UploadChapterForm({ mangaId }: { mangaId: string }) {
  const [chapterNumber, setChapterNumber] = useState("");
  const [title, setTitle] = useState("");
  const [files, setFiles] = useState<StagedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((incoming: FileList | File[]) => {
    const valid = Array.from(incoming).filter((f) =>
      ["image/webp", "image/png", "image/jpeg"].includes(f.type)
    );
    const staged = valid
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
      .map((file) => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      }));
    setFiles((prev) => [...prev, ...staged]);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const removeFile = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id));

  const move = (index: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      const a = next[index]!;
      const b = next[target]!;
      next[index] = b;
      next[target] = a;
      return next;
    });
  };

  const reset = () => {
    setFiles([]);
    setStatus("idle");
    setProgress(0);
    setError(null);
  };

  const handleUpload = async () => {
    if (!chapterNumber || files.length === 0) return;
    setError(null);
    try {
      setStatus("creating");
      const formData = new FormData();
      formData.set("mangaId", mangaId);
      formData.set("chapterNumber", chapterNumber);
      if (title) formData.set("title", title);
      const chapter = await createChapter(formData);

      setStatus("uploading");
      setProgress(0);

      const pages = await uploadChapterPagesDirect(
        { mangaId, chapterNumber: parseFloat(chapterNumber), files: files.map((f) => f.file) },
        (done, total) => setProgress(Math.round((done / total) * 90))
      );

      await savePageRecords(chapter.id, pages);
      setProgress(100);

      await publishChapter(chapter.id, true);
      setStatus("done");
    } catch (e: any) {
      setStatus("error");
      setError(e.message ?? "Upload gagal");
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass grid gap-4 rounded-lg p-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Nomor Chapter</label>
          <input
            type="number"
            step="0.1"
            value={chapterNumber}
            onChange={(e) => setChapterNumber(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Contoh: 12 atau 12.5"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Judul (opsional)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Judul chapter"
          />
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 text-center transition cursor-pointer",
          dragActive ? "border-primary bg-primary/5" : "border-border"
        )}
      >
        <UploadCloud size={32} className="mb-2 text-primary" />
        <p className="text-sm">Drag & drop halaman di sini, atau klik untuk memilih file/folder</p>
        <p className="mt-1 text-xs text-muted-foreground">Mendukung webp, png, jpg, jpeg — multi file & folder</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/webp,image/png,image/jpeg"
          className="hidden"
          // @ts-expect-error - webkitdirectory is non-standard but widely supported for folder upload
          webkitdirectory=""
          directory=""
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{files.length} halaman siap diupload — urutan bisa diatur ulang</p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {files.map((f, i) => (
              <div key={f.id} className="glass relative rounded-md p-1">
                <div className="relative aspect-[2/3] overflow-hidden rounded-sm">
                  <Image src={f.previewUrl} alt={f.file.name} fill className="object-cover" />
                </div>
                <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white">
                  {i + 1}
                </span>
                <div className="mt-1 flex items-center justify-between">
                  <button onClick={() => move(i, -1)} disabled={i === 0}>
                    <ArrowUp size={13} className={i === 0 ? "opacity-30" : ""} />
                  </button>
                  <GripVertical size={13} className="text-muted-foreground" />
                  <button onClick={() => move(i, 1)} disabled={i === files.length - 1}>
                    <ArrowDown size={13} className={i === files.length - 1 ? "opacity-30" : ""} />
                  </button>
                  <button onClick={() => removeFile(f.id)}>
                    <X size={13} className="text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {status === "uploading" || status === "creating" ? (
        <div className="space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner size={14} />
            {status === "creating" ? "Membuat chapter..." : `Mengupload halaman... ${Math.round(progress)}%`}
          </p>
        </div>
      ) : null}

      {status === "done" && (
        <p className="flex items-center gap-2 text-sm text-green-500">
          <CheckCircle2 size={16} /> Chapter berhasil diupload dan dipublikasikan!
        </p>
      )}

      {status === "error" && (
        <div className="flex items-center justify-between rounded-md bg-red-500/10 p-3 text-sm text-red-500">
          <span>{error}</span>
          <button onClick={handleUpload} className="flex items-center gap-1">
            <RotateCcw size={14} /> Coba Lagi
          </button>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleUpload}
          disabled={!chapterNumber || files.length === 0 || status === "creating" || status === "uploading"}
          className="rounded-md bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          Upload & Publikasikan
        </button>
        <button onClick={reset} className="rounded-md border border-border px-5 py-2.5 text-sm">
          Reset
        </button>
      </div>
    </div>
  );
}
