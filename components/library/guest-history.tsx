"use client";

import { formatDistanceToNow } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { PageShell } from "@/components/layout/page-shell";
import { HistoryList } from "@/components/manga/history-list";
import { GuestNotice } from "@/components/library/guest-notice";
import { useLocalLibrary } from "@/components/library/use-local-library";
import { getLocalHistory } from "@/lib/local-library";

/** Halaman riwayat untuk pengunjung yang belum login (data dari browser). */
export function GuestHistory() {
  const history = useLocalLibrary(getLocalHistory);
  const items = (history ?? []).map((h) => ({
    id: h.mangaId,
    chapterNumber: h.chapterNumber,
    mangaTitle: h.mangaTitle,
    progress: h.progress,
    timeAgo: formatDistanceToNow(new Date(h.lastReadAt), { addSuffix: true, locale: idLocale }),
  }));

  return (
    <PageShell
      title="Riwayat"
      subtitle="Terakhir diputar. Lanjutkan dari bagian yang kamu tinggalkan."
      count={items.length}
      countLabel="DIPUTAR"
      seed={17}
    >
      <GuestNotice what="riwayat baca" redirect="/history" />
      {history !== null && <HistoryList items={items} />}
    </PageShell>
  );
}
