import { createClient } from "@/lib/supabase/server";
import { Eye, Users, MessageSquare, Star, HardDrive, Upload, UserX } from "lucide-react";
import Link from "next/link";

async function getDashboardStats() {
  const supabase = await createClient();

  const [{ data: manga }, { count: userCount }, { count: commentCount }, { data: recentChapters }, { data: recentComments }, { data: visitorStats }] =
    await Promise.all([
      supabase.from("manga").select("*").single(),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("comments").select("*", { count: "exact", head: true }).eq("is_deleted", false),
      supabase.from("chapters").select("*").order("created_at", { ascending: false }).limit(5),
      supabase
        .from("comments")
        .select("*, author:profiles!comments_user_id_fkey(*)")
        .eq("is_deleted", false)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase.rpc("get_visitor_stats"),
    ]);

  return { manga, userCount, commentCount, recentChapters, recentComments, visitorStats: visitorStats?.[0] ?? null };
}

export default async function AdminDashboardPage() {
  const { manga, userCount, commentCount, recentChapters, recentComments, visitorStats } = await getDashboardStats();

  const stats = [
    { label: "Total Views", value: manga?.total_views.toLocaleString("id-ID") ?? 0, icon: Eye },
    { label: "Pengguna Terdaftar", value: userCount ?? 0, icon: Users },
    { label: "Komentar", value: commentCount ?? 0, icon: MessageSquare },
    { label: "Rating", value: `${manga?.average_rating.toFixed(1) ?? 0} (${manga?.total_ratings ?? 0})`, icon: Star },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <Link
          href="/admin/upload"
          className="flex items-center gap-1.5 rounded-md bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Upload size={16} /> Upload Chapter
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-lg p-4">
            <s.icon size={20} className="mb-2 text-primary" />
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 glass rounded-lg p-4">
        <h2 className="mb-3 flex items-center gap-2 font-semibold">
          <UserX size={18} className="text-primary" /> Pengunjung Belum Login
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-2xl font-bold">{Number(visitorStats?.anonymous_unique_visitors ?? 0).toLocaleString("id-ID")}</p>
            <p className="text-sm text-muted-foreground">Pengunjung unik (belum login)</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{Number(visitorStats?.anonymous_views ?? 0).toLocaleString("id-ID")}</p>
            <p className="text-sm text-muted-foreground">Total baca (belum login)</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{Number(visitorStats?.logged_in_views ?? 0).toLocaleString("id-ID")}</p>
            <p className="text-sm text-muted-foreground">Total baca (sudah login)</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          "Pengunjung unik" dihitung dari alamat IP berbeda — perkiraan, bukan angka pasti (satu orang bisa kehitung
          beberapa kali kalau gonta-ganti jaringan/perangkat).
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="glass rounded-lg p-4">
          <h2 className="mb-3 font-semibold">Chapter Terbaru</h2>
          <div className="space-y-2">
            {recentChapters?.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <span>Chapter {c.chapter_number} {c.title}</span>
                <span className={c.is_published ? "text-green-500" : "text-yellow-500"}>
                  {c.is_published ? "Published" : "Draft"}
                </span>
              </div>
            ))}
          </div>
          <Link href="/admin/chapters" className="mt-3 inline-block text-sm text-primary">
            Kelola semua chapter →
          </Link>
        </div>

        <div className="glass rounded-lg p-4">
          <h2 className="mb-3 font-semibold">Komentar Terbaru</h2>
          <div className="space-y-2">
            {recentComments?.map((c: any) => (
              <div key={c.id} className="text-sm">
                <span className="font-medium">{c.author?.username}: </span>
                <span className="text-muted-foreground line-clamp-1">{c.content}</span>
              </div>
            ))}
          </div>
          <Link href="/admin/comments" className="mt-3 inline-block text-sm text-primary">
            Kelola semua komentar →
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <Link href="/admin/manga-settings" className="text-sm text-primary">
          Edit informasi manga (cover, banner, deskripsi) →
        </Link>
        <Link href="/admin/artwork" className="text-sm text-primary">
          Kelola Artwork →
        </Link>
      </div>
    </div>
  );
}
