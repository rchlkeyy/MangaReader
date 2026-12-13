import Link from "next/link";
import Image from "next/image";
import { getAllChapterComments } from "@/actions/comments";
import { UserCircle, ShieldCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { parseCommentPreview } from "@/lib/utils/comment-preview";

export const metadata = { title: "Semua Komentar" };

export default async function AllCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Number(pageParam ?? 1);
  const { comments, total, pageSize } = await getAllChapterComments(page);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Semua Komentar ({total})</h1>

      <div className="space-y-3">
        {comments.map((c: any) => {
          const { text, mediaUrls } = parseCommentPreview(c.content);
          return (
            <Link
              key={c.id}
              href={`/chapter/${c.chapter?.chapter_number}#comment-${c.id}`}
              className="glass block min-w-0 rounded-lg p-4 transition hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {c.author?.avatar_url ? (
                    <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full">
                      <Image src={c.author.avatar_url} alt="" fill className="object-cover" />
                    </div>
                  ) : (
                    <UserCircle size={24} className="shrink-0 text-muted-foreground" />
                  )}
                  <span className="flex min-w-0 items-center gap-1.5 truncate text-sm font-medium">
                    <span className="truncate">{c.author?.display_name ?? c.author?.username}</span>
                    {c.author?.role === "admin" && (
                      <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        <ShieldCheck size={10} /> Admin
                      </span>
                    )}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                  Chapter {c.chapter?.chapter_number}
                </span>
              </div>
              {text && <p className="mt-2 line-clamp-2 break-words text-sm text-muted-foreground">{text}</p>}
              {mediaUrls.length > 0 && (
                <div className="mt-2 flex gap-1.5">
                  {mediaUrls.slice(0, 3).map((url, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={url} alt="" className="h-10 w-10 rounded-md object-cover" />
                  ))}
                </div>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(c.created_at), { addSuffix: true, locale: idLocale })}
              </p>
            </Link>
          );
        })}
        {comments.length === 0 && <p className="text-sm text-muted-foreground">Belum ada komentar.</p>}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/comments?page=${p}`}
              className={`rounded-md px-3 py-1 text-sm ${p === page ? "bg-primary text-primary-foreground" : "border border-border"}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
