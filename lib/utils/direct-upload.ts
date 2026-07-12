import { createClient } from "@/lib/supabase/client";

const VALID_EXT = ["webp", "png", "jpg", "jpeg", "gif"];

/**
 * Upload gambar komentar langsung dari browser (bukan lewat Server Action)
 * biar gak kena limit ukuran body Vercel.
 */
export async function uploadCommentImageDirect(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  if (!VALID_EXT.includes(ext)) {
    throw new Error("Format gambar tidak didukung");
  }

  const supabase = createClient();
  const path = `${userId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage.from("comment-images").upload(path, file, {
    contentType: file.type,
  });
  if (error) throw new Error(error.message);

  const { data: pub } = supabase.storage.from("comment-images").getPublicUrl(path);
  return pub.publicUrl;
}

/**
 * Upload satu file gambar chapter LANGSUNG dari browser ke Supabase Storage.
 * Ini menghindari request body Next.js Server Action / limit ukuran request
 * Vercel (~4.5MB), karena bytes gambar gak pernah lewat server Next.js sama sekali.
 */
export async function uploadChapterPageDirect(params: {
  mangaId: string;
  chapterNumber: number;
  pageNumber: number;
  file: File;
}): Promise<{ page_number: number; image_url: string }> {
  const { mangaId, chapterNumber, pageNumber, file } = params;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  if (!VALID_EXT.includes(ext)) {
    throw new Error(`Format tidak didukung: ${file.name}`);
  }

  const supabase = createClient();
  const path = `${mangaId}/${chapterNumber}/${String(pageNumber).padStart(3, "0")}.${ext}`;

  const { error } = await supabase.storage.from("chapters").upload(path, file, {
    contentType: file.type,
    upsert: true,
  });
  if (error) throw new Error(`Upload gagal untuk ${file.name}: ${error.message}`);

  const { data: pub } = supabase.storage.from("chapters").getPublicUrl(path);
  return { page_number: pageNumber, image_url: `${pub.publicUrl}?v=${Date.now()}` };
}

/**
 * Upload banyak file sekaligus, satu-satu (bukan paralel penuh) biar gak
 * membebani koneksi & gampang dilacak progressnya kalau perlu nanti.
 */
export async function uploadChapterPagesDirect(
  params: { mangaId: string; chapterNumber: number; files: File[] },
  onProgress?: (done: number, total: number) => void
): Promise<{ page_number: number; image_url: string }[]> {
  const results: { page_number: number; image_url: string }[] = [];
  for (let i = 0; i < params.files.length; i++) {
    const file = params.files[i];
    if (!file) continue;
    const result = await uploadChapterPageDirect({
      mangaId: params.mangaId,
      chapterNumber: params.chapterNumber,
      pageNumber: i + 1,
      file,
    });
    results.push(result);
    onProgress?.(i + 1, params.files.length);
  }
  return results;
}
