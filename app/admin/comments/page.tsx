import { createClient } from "@/lib/supabase/server";
import { AdminCommentsClient } from "@/components/admin/admin-comments-client";

export default async function AdminCommentsPage() {
  const supabase = await createClient();

  const { data: comments } = await supabase
    .from("comments")
    .select("*, author:profiles!comments_user_id_fkey(*)")
    .order("created_at", { ascending: false })
    .limit(100);

  const { data: reports } = await supabase
    .from("reports")
    .select("*, comment:comments(*, author:profiles!comments_user_id_fkey(*))")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Kelola Komentar</h1>
      <AdminCommentsClient comments={comments ?? []} reports={reports ?? []} />
    </div>
  );
}
