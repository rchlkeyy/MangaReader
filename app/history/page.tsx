import { createClient } from "@/lib/supabase/server";
import { getUserHistory } from "@/actions/reading";
import { formatDistanceToNow } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { PageShell } from "@/components/layout/page-shell";
import { HistoryList } from "@/components/manga/history-list";
import { GuestHistory } from "@/components/library/guest-history";

export const metadata = { title: "Riwayat Baca" };

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  // belum login: tampilkan riwayat yang tersimpan di browser (tidak perlu login)
  if (!user) return <GuestHistory />;

  const history = await getUserHistory();

  const items = history.map((h: any) => ({
    id: h.id as string,
    chapterNumber: h.chapter.chapter_number as number,
    mangaTitle: h.manga.title as string,
    progress: Math.min(1, Math.max(0, Number(h.scroll_position) || 0)),
    timeAgo: formatDistanceToNow(new Date(h.last_read_at), { addSuffix: true, locale: idLocale }),
  }));

  return (
    <PageShell title="Riwayat" subtitle="Riwayat bacamu. Lanjutkan dari bagian yang kamu tinggalkan." count={items.length} countLabel="DIBACA" seed={17}>
      <HistoryList items={items} />
    </PageShell>
  );
}
