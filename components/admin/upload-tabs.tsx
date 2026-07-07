"use client";

import { useState } from "react";
import { UploadChapterForm } from "@/components/admin/upload-chapter-form";
import { BulkUploadForm } from "@/components/admin/bulk-upload-form";

export function UploadTabs({ mangaId }: { mangaId: string }) {
  const [tab, setTab] = useState<"single" | "bulk">("single");

  return (
    <div>
      <div className="mb-6 flex gap-2 border-b border-border">
        <button
          onClick={() => setTab("single")}
          className={`border-b-2 px-3 py-2 text-sm ${tab === "single" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
        >
          Upload Satu Chapter
        </button>
        <button
          onClick={() => setTab("bulk")}
          className={`border-b-2 px-3 py-2 text-sm ${tab === "bulk" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
        >
          Bulk Upload (ZIP)
        </button>
      </div>

      {tab === "single" ? <UploadChapterForm mangaId={mangaId} /> : <BulkUploadForm mangaId={mangaId} />}
    </div>
  );
}
