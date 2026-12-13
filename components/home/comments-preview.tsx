import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, UserCircle } from "lucide-react";
import { VfxField } from "@/components/vfx/vfx-field";
import { parseCommentPreview } from "@/lib/utils/comment-preview";

export function CommentsPreview({ comments }: { comments: any[] }) {
  return (
    <section
      className="zigzag-top halftone relative mt-6 bg-band"
    >
      <VfxField count={2} />
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">
            Komentar Pembaca
          </h2>
          <Link
            href="/comments"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-lime px-4 py-1.5 text-sm font-bold text-black transition hover:bg-block hover:text-blocktext"
          >
            Semua Komentar <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {comments.slice(0, 4).map((c: any) => {
            const { text, mediaUrls } = parseCommentPreview(c.content);
            return (
              <Link
                key={c.id}
                href={`/chapter/${c.chapter?.chapter_number}#comment-${c.id}`}
                className="sticker sticker-press min-w-0 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {c.author?.avatar_url ? (
                      <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border-2 border-ink">
                        <Image src={c.author.avatar_url} alt="" fill className="object-cover" />
                      </span>
                    ) : (
                      <UserCircle size={26} className="shrink-0" />
                    )}
                    <span className="flex min-w-0 items-center gap-1.5 text-sm font-bold">
                      <span className="truncate">{c.author?.display_name ?? c.author?.username}</span>
                      {c.author?.role === "admin" && (
                        <span className="flex shrink-0 items-center gap-0.5 bg-block px-1.5 py-0.5 text-[10px] font-bold text-blocktext">
                          <ShieldCheck size={10} /> Admin
                        </span>
                      )}
                    </span>
                  </div>
                  <span className="shrink-0 bg-lime px-2 py-0.5 text-xs font-bold text-black ring-2 ring-ink">
                    Ch. {c.chapter?.chapter_number}
                  </span>
                </div>
                {text && <p className="mt-2 line-clamp-2 break-words text-sm font-medium text-ink/80">{text}</p>}
                {mediaUrls.length > 0 && (
                  <div className="mt-2 flex gap-1.5">
                    {mediaUrls.slice(0, 3).map((url, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={url} alt="" className="h-10 w-10 border-2 border-ink object-cover" />
                    ))}
                  </div>
                )}
              </Link>
            );
          })}
          {comments.length === 0 && (
            <p className="sticker p-4 text-sm font-semibold md:col-span-2">
              Belum ada komentar. Jadilah yang pertama!
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
