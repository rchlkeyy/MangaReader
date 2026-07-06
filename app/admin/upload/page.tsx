import { createClient } from "@/lib/supabase/server";
import { UploadChapterForm } from "@/components/admin/upload-chapter-form";

export default async function AdminUploadPage() {
  const supabase = await createClient();
  const { data: manga } = await supabase.from("manga").select("id, title").single();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Upload Chapter</h1>
      {manga && <UploadChapterForm mangaId={manga.id} />}
    </div>
  );
}
