// Bookmark & riwayat baca untuk pengunjung yang BELUM login: disimpan di browser (localStorage).
// Pengguna yang sudah login tetap memakai database (lihat actions/reading.ts).
// Saat pengunjung login, isi di sini dipindahkan ke akunnya oleh <LibrarySync />.

const BM_KEY = "mr:bookmarks:v1";
const HIS_KEY = "mr:history:v1";
export const LIBRARY_EVENT = "mr-library-change";

const MAX_BOOKMARKS = 200;
const MAX_HISTORY = 30;

export type LocalBookmark = {
  chapterId: string;
  chapterNumber: number;
  title: string | null;
  createdAt: number;
};

export type LocalHistory = {
  mangaId: string;
  chapterId: string;
  chapterNumber: number;
  mangaTitle: string;
  /** 0..1 */
  progress: number;
  lastReadAt: number;
};

const isStr = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length < 200;
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function readList(key: string): unknown[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(key: string, list: unknown[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // storage penuh / diblokir (mis. mode privat): abaikan saja
  }
  window.dispatchEvent(new Event(LIBRARY_EVENT));
}

export function getLocalBookmarks(): LocalBookmark[] {
  return (readList(BM_KEY) as Partial<LocalBookmark>[])
    .filter((b) => isStr(b?.chapterId) && isNum(b?.chapterNumber) && isNum(b?.createdAt))
    .map((b) => ({
      chapterId: b.chapterId as string,
      chapterNumber: b.chapterNumber as number,
      title: typeof b.title === "string" ? b.title : null,
      createdAt: b.createdAt as number,
    }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function isLocalBookmarked(chapterId: string): boolean {
  return getLocalBookmarks().some((b) => b.chapterId === chapterId);
}

/** Tambah/hapus bookmark. Mengembalikan status terbaru (true = sekarang tersimpan). */
export function toggleLocalBookmark(b: { chapterId: string; chapterNumber: number; title: string | null }): boolean {
  const list = getLocalBookmarks();
  const exists = list.some((x) => x.chapterId === b.chapterId);
  const next = exists
    ? list.filter((x) => x.chapterId !== b.chapterId)
    : [{ ...b, createdAt: Date.now() }, ...list].slice(0, MAX_BOOKMARKS);
  writeList(BM_KEY, next);
  return !exists;
}

export function getLocalHistory(): LocalHistory[] {
  return (readList(HIS_KEY) as Partial<LocalHistory>[])
    .filter(
      (h) =>
        isStr(h?.mangaId) && isStr(h?.chapterId) && isNum(h?.chapterNumber) && isStr(h?.mangaTitle) &&
        isNum(h?.progress) && isNum(h?.lastReadAt)
    )
    .map((h) => ({
      mangaId: h.mangaId as string,
      chapterId: h.chapterId as string,
      chapterNumber: h.chapterNumber as number,
      mangaTitle: h.mangaTitle as string,
      progress: Math.min(1, Math.max(0, h.progress as number)),
      lastReadAt: h.lastReadAt as number,
    }))
    .sort((a, b) => b.lastReadAt - a.lastReadAt);
}

export function getLocalHistoryFor(mangaId: string): LocalHistory | null {
  return getLocalHistory().find((h) => h.mangaId === mangaId) ?? null;
}

/** Satu entri per manga (sama seperti di database): chapter terakhir yang dibaca. */
export function saveLocalHistory(h: Omit<LocalHistory, "lastReadAt">) {
  const rest = getLocalHistory().filter((x) => x.mangaId !== h.mangaId);
  writeList(HIS_KEY, [{ ...h, lastReadAt: Date.now() }, ...rest].slice(0, MAX_HISTORY));
}

export function hasLocalLibrary(): boolean {
  return getLocalBookmarks().length > 0 || getLocalHistory().length > 0;
}

export function clearLocalLibrary() {
  try {
    window.localStorage.removeItem(BM_KEY);
    window.localStorage.removeItem(HIS_KEY);
  } catch {
    // abaikan
  }
  window.dispatchEvent(new Event(LIBRARY_EVENT));
}
