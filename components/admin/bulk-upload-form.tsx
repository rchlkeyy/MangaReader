"use client";

import { useState } from "react";
import JSZip from "jszip";
import { createChapter, savePageRecords, publishChapter } from "@/actions/chapters";
import { uploadChapterPagesDirect } from "@/lib/utils/direct-upload";
import { UploadCloud, Loader2, CheckCircle2, XCircle } from "lucide-react";

interface ChapterJob {
  name: string;
  chapterNumber: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
  pageCount?: number;
}

function extractChapterNumber(filename: string): number | null {
  const cleaned = filename.replace(/\.zip$/i, "");
  const match = cleaned.match(/(\d+(\.\d+)?)/);
  return match?.[1] ? parseFloat(match[1]) : null;
}

const IMAGE_EXT = ["webp", "png", "jpg", "jpeg"];

export function BulkUploadForm({ mangaId }: { mangaId: string }) {
  const [jobs, setJobs] = useState<ChapterJob[]>([]);
  const [processing, setProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file: File) => {
    setProcessing(true);
    setJobs([]);

    const outerZip = await JSZip.loadAsync(file);
    const chapterEntries = Object.values(outerZip.files).filter(
      (f) => !f.dir && f.name.toLowerCase().endsWith(".zip")
    );

    if (chapterEntries.length === 0) {
      alert("Tidak ditemukan file .zip per chapter di dalam zip ini. Pastikan strukturnya: zip-utama berisi beberapa file .zip, satu per chapter.");
      setProcessing(false);
      return;
    }

    const initialJobs: ChapterJob[] = chapterEntries
      .map((entry) => {
        const num = extractChapterNumber(entry.name);
        return { name: entry.name, chapterNumber: num ?? -1, status: "pending" as const };
      })
      .filter((j) => j.chapterNumber > 0)
      .sort((a, b) => a.chapterNumber - b.chapterNumber);

    setJobs(initialJobs);

    for (const job of initialJobs) {
      setJobs((prev) => prev.map((j) => (j.name === job.name ? { ...j, status: "uploading" } : j)));
      try {
        const entry = chapterEntries.find((e) => e.name === job.name)!;
        const innerBuffer = await entry.async("arraybuffer");
        const innerZip = await JSZip.loadAsync(innerBuffer);

        const imageEntries = Object.values(innerZip.files)
          .filter((f) => !f.dir && IMAGE_EXT.includes(f.name.split(".").pop()?.toLowerCase() ?? ""))
          .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

        if (imageEntries.length === 0) {
          throw new Error("Tidak ada gambar di dalam zip chapter ini");
        }

        const files: File[] = await Promise.all(
          imageEntries.map(async (imgEntry) => {
            const blob = await imgEntry.async("blob");
            const filename = imgEntry.name.split("/").pop() ?? imgEntry.name;
            return new File([blob], filename, { type: blob.type || "image/webp" });
          })
        );

        const formData = new FormData();
        formData.set("mangaId", mangaId);
        formData.set("chapterNumber", String(job.chapterNumber));
        const chapter = await createChapter(formData);
        const pages = await uploadChapterPagesDirect({ mangaId, chapterNumber: job.chapterNumber, files });
        await savePageRecords(chapter.id, pages);
        await publishChapter(chapter.id, true);

        setJobs((prev) =>
          prev.map((j) => (j.name === job.name ? { ...j, status: "done", pageCount: files.length } : j))
        );
      } catch (err: any) {
        setJobs((prev) =>
          prev.map((j) => (j.name === job.name ? { ...j, status: "error", error: err.message } : j))
        );
      }
    }

    setProcessing(false);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => document.getElementById("bulk-zip-input")?.click()}
        className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 text-center transition cursor-pointer ${
          dragActive ? "border-primary bg-primary/5" : "border-border"
        }`}
      >
        <UploadCloud size={32} className="mb-2 text-primary" />
        <p className="text-sm">Drag & drop satu file .zip utama, atau klik untuk memilih</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Struktur: zip-utama berisi beberapa file .zip (satu per chapter), nama file zip = nomor chapter
          (misal: <code>1.zip</code>, <code>2.zip</code>, <code>12.5.zip</code>)
        </p>
        <input
          id="bulk-zip-input"
          type="file"
          accept=".zip"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>

      {jobs.length > 0 && (
        <div className="space-y-2">
          {jobs.map((job) => (
            <div key={job.name} className="glass flex items-center justify-between rounded-lg p-3 text-sm">
              <span>
                Chapter {job.chapterNumber} <span className="text-muted-foreground">({job.name})</span>
              </span>
              <span className="flex items-center gap-1.5">
                {job.status === "pending" && <span className="text-muted-foreground">Menunggu</span>}
                {job.status === "uploading" && (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Mengupload...
                  </>
                )}
                {job.status === "done" && (
                  <span className="flex items-center gap-1 text-green-500">
                    <CheckCircle2 size={14} /> Selesai ({job.pageCount} halaman)
                  </span>
                )}
                {job.status === "error" && (
                  <span className="flex items-center gap-1 text-red-500" title={job.error}>
                    <XCircle size={14} /> Gagal: {job.error}
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
