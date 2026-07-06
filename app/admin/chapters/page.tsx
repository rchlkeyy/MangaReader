import { createClient } from "@/lib/supabase/server";
import { AdminChapterRow } from "@/components/admin/admin-chapter-row";
import Link from "next/link";
import { Upload } from "lucide-react";

export default async function AdminChaptersPage() {
  const supabase = await createClient();
  const { data: chapters } = await supabase
    .from("chapters")
    .select("*")
    .order("chapter_number", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Kelola Chapter</h1>
        <Link href="/admin/upload" className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm text-white">
          <Upload size={16} /> Upload Baru
        </Link>
      </div>

      <div className="space-y-2">
        {chapters?.map((c) => <AdminChapterRow key={c.id} chapter={c} />)}
        {chapters?.length === 0 && <p className="text-sm text-muted-foreground">Belum ada chapter.</p>}
      </div>
    </div>
  );
}
