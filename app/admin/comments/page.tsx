import { createClient } from "@/lib/supabase/server";
import { AdminCommentRow } from "@/components/admin/admin-comment-row";

export default async function AdminCommentsPage() {
  const supabase = await createClient();

  const { data: comments } = await supabase
    .from("comments")
    .select("*, author:profiles!comments_user_id_fkey(*)")
    .order("created_at", { ascending: false })
    .limit(50);

  const { data: reports } = await supabase
    .from("reports")
    .select("*, comment:comments(*, author:profiles!comments_user_id_fkey(*))")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Kelola Komentar</h1>

      {reports && reports.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 font-semibold text-red-500">Laporan Tertunda ({reports.length})</h2>
          <div className="space-y-2">
            {reports.map((r: any) => (
              <div key={r.id} className="glass rounded-lg p-3">
                <p className="text-sm">
                  <span className="font-medium">{r.comment?.author?.username}: </span>
                  {r.comment?.content}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Alasan: {r.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="mb-3 font-semibold">Semua Komentar</h2>
      <div className="space-y-2">
        {comments?.map((c: any) => <AdminCommentRow key={c.id} comment={c} />)}
      </div>
    </div>
  );
}
