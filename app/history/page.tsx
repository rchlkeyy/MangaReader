import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserHistory } from "@/actions/reading";
import Link from "next/link";
import { Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id as idLocale } from "date-fns/locale";

export const metadata = { title: "Riwayat Baca" };

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/history");

  const history = await getUserHistory();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Riwayat Baca</h1>
      <div className="space-y-2">
        {history.map((h: any) => (
          <Link
            key={h.id}
            href={`/chapter/${h.chapter.chapter_number}`}
            className="glass flex items-center justify-between rounded-lg p-4"
          >
            <div>
              <p className="font-medium">{h.manga.title} — Chapter {h.chapter.chapter_number}</p>
              <p className="text-sm text-muted-foreground">
                {Math.round(h.scroll_position * 100)}% terbaca
              </p>
            </div>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock size={13} />
              {formatDistanceToNow(new Date(h.last_read_at), { addSuffix: true, locale: idLocale })}
            </span>
          </Link>
        ))}
        {history.length === 0 && <p className="text-sm text-muted-foreground">Belum ada riwayat baca.</p>}
      </div>
    </div>
  );
}
