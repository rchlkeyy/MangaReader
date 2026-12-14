"use client";

import { useEffect, useRef } from "react";
import { useAuthUser } from "@/hooks/use-auth-user";
import { importLocalLibrary } from "@/actions/reading";
import { clearLocalLibrary, getLocalBookmarks, getLocalHistory, hasLocalLibrary } from "@/lib/local-library";

/**
 * Tidak menampilkan apa pun. Kalau pengunjung punya bookmark/riwayat di browser lalu login,
 * datanya dipindahkan ke akunnya, kemudian data lokal dibersihkan. Kalau gagal, data lokal dibiarkan.
 */
export function LibrarySync() {
  const auth = useAuthUser();
  const running = useRef(false);

  useEffect(() => {
    if (!auth.ready || !auth.userId || running.current || !hasLocalLibrary()) return;
    running.current = true;

    const bookmarks = getLocalBookmarks().map((b) => ({ chapterId: b.chapterId, createdAt: b.createdAt }));
    const history = getLocalHistory().map((h) => ({
      mangaId: h.mangaId,
      chapterId: h.chapterId,
      progress: h.progress,
      lastReadAt: h.lastReadAt,
    }));

    importLocalLibrary({ bookmarks, history })
      .then((res) => {
        if (res.ok) clearLocalLibrary();
      })
      .catch(() => {})
      .finally(() => {
        running.current = false;
      });
  }, [auth.ready, auth.userId]);

  return null;
}
