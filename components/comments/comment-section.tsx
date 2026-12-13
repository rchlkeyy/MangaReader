"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import EmojiPicker from "emoji-picker-react";
import { createClient } from "@/lib/supabase/client";
import { GifPicker } from "@/components/comments/gif-picker";
import { uploadCommentImageDirect } from "@/lib/utils/direct-upload";
import {
  postComment,
  editComment,
  deleteComment,
  toggleLikeComment,
  reportComment,
  getComments,
} from "@/actions/comments";
import type { Comment } from "@/types/database";
import {
  Heart,
  Reply,
  Pencil,
  Trash2,
  Flag,
  Smile,
  Send,
  UserCircle,
  ImagePlus,
  Film,
  ArrowUpDown,
  ShieldCheck,
  LogIn,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id as idLocale } from "date-fns/locale";

type SortMode = "newest" | "oldest" | "popular";

function AdminBadge() {
  return (
    <span className="flex items-center gap-0.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
      <ShieldCheck size={10} /> Admin
    </span>
  );
}

function LoginRequiredNotice() {
  return (
    <div className="mb-3 flex items-center justify-between rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">
      <span className="flex items-center gap-2">
        <LogIn size={15} /> Kamu perlu login dulu untuk melakukan ini.
      </span>
      <Link href="/login" className="font-medium underline">
        Login
      </Link>
    </div>
  );
}

function isAuthError(err: unknown) {
  return err instanceof Error && err.message.toLowerCase().includes("login");
}

export function CommentSection({ chapterId, mangaId }: { chapterId?: string; mangaId?: string }) {
  const supabase = createClient();
  const [comments, setComments] = useState<Comment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortMode>("newest");
  const [newComment, setNewComment] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [showGif, setShowGif] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [pending, startTransition] = useTransition();

  const load = async (p = 1, s: SortMode = sort) => {
    const res = await getComments({ chapterId, mangaId, page: p, sort: s });
    setComments(res.comments as Comment[]);
    setTotal(res.total);
  };

  const applyLocalLike = (commentId: string, liked: boolean) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          return { ...c, liked_by_me: liked, like_count: c.like_count + (liked ? 1 : -1) };
        }
        if (c.replies?.some((r) => r.id === commentId)) {
          return {
            ...c,
            replies: c.replies.map((r) =>
              r.id === commentId ? { ...r, liked_by_me: liked, like_count: r.like_count + (liked ? 1 : -1) } : r
            ),
          };
        }
        return c;
      })
    );
  };

  useEffect(() => {
    load(page, sort);
    supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId, mangaId, page, sort]);

  useEffect(() => {
    const channel = supabase
      .channel(`comments-${chapterId ?? mangaId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, () => load(page, sort))
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId, mangaId, page, sort]);

  const submit = () => {
    if (!newComment.trim()) return;
    setNeedsLogin(false);
    startTransition(async () => {
      try {
        await postComment({ content: newComment, chapterId, mangaId });
        setNewComment("");
        setShowEmoji(false);
        setShowGif(false);
        load(page, sort);
      } catch (err) {
        if (isAuthError(err)) setNeedsLogin(true);
      }
    });
  };

  const handleImageUpload = async (file: File, setter: (v: (c: string) => string) => void) => {
    if (!currentUserId) {
      setNeedsLogin(true);
      return;
    }
    try {
      const url = await uploadCommentImageDirect(currentUserId, file);
      setter((c) => `${c}${c ? "\n" : ""}![gambar](${url})`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal upload gambar");
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold">Komentar ({total})</h3>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <ArrowUpDown size={14} />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortMode);
              setPage(1);
            }}
            className="rounded-md border border-border bg-background px-2 py-1 text-sm outline-none"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="popular">Terpopuler</option>
          </select>
        </div>
      </div>

      {needsLogin && <LoginRequiredNotice />}

      <div className="glass mb-6 rounded-lg p-3">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Tulis komentar... (markdown & @mention didukung)"
          rows={3}
          className="w-full resize-none bg-transparent text-sm outline-none"
        />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => { setShowEmoji((v) => !v); setShowGif(false); }} className="text-muted-foreground" title="Emoji">
              <Smile size={18} />
            </button>
            <button onClick={() => { setShowGif((v) => !v); setShowEmoji(false); }} className="text-muted-foreground" title="Pilih GIF">
              <Film size={18} />
            </button>
            <label className="cursor-pointer text-muted-foreground" title="Upload gambar">
              <ImagePlus size={18} />
              <input
                type="file"
                accept="image/webp,image/png,image/jpeg,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) startTransition(() => handleImageUpload(file, setNewComment));
                }}
              />
            </label>
          </div>
          {showEmoji && (
            <div className="absolute bottom-8 left-0 z-10">
              <EmojiPicker onEmojiClick={(e) => setNewComment((c) => c + e.emoji)} />
            </div>
          )}
          {showGif && (
            <div className="absolute bottom-8 left-0 z-10">
              <GifPicker
                onSelect={(url) => setNewComment((c) => `${c}${c ? "\n" : ""}![gif](${url})`)}
                onClose={() => setShowGif(false)}
              />
            </div>
          )}
          <button
            onClick={submit}
            disabled={pending || !newComment.trim()}
            className="flex items-center gap-1.5 rounded-md bg-gradient-to-r from-primary to-accent px-4 py-1.5 text-sm text-primary-foreground disabled:opacity-50"
          >
            <Send size={14} /> Kirim
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {comments.map((c) => (
          <CommentItem
            key={c.id}
            comment={c}
            currentUserId={currentUserId}
            chapterId={chapterId}
            mangaId={mangaId}
            onChanged={() => load(page, sort)}
            onNeedsLogin={() => setNeedsLogin(true)}
            onLikeToggled={applyLocalLike}
          />
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground">Belum ada komentar.</p>
        )}
      </div>

      {total > 20 && (
        <div className="mt-6 flex justify-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-md border border-border px-3 py-1 text-sm disabled:opacity-40"
          >
            Sebelumnya
          </button>
          <button
            disabled={page * 20 >= total}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-md border border-border px-3 py-1 text-sm disabled:opacity-40"
          >
            Selanjutnya
          </button>
        </div>
      )}
    </div>
  );
}

function CommentItem({
  comment,
  currentUserId,
  chapterId,
  mangaId,
  onChanged,
  onNeedsLogin,
  onLikeToggled,
}: {
  comment: Comment;
  currentUserId: string | null;
  chapterId?: string;
  mangaId?: string;
  onChanged: () => void;
  onNeedsLogin: () => void;
  onLikeToggled: (commentId: string, liked: boolean) => void;
}) {
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [showReplyEmoji, setShowReplyEmoji] = useState(false);
  const [showReplyGif, setShowReplyGif] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [pending, startTransition] = useTransition();

  const isOwner = currentUserId === comment.user_id;
  const isAdminAuthor = comment.author?.role === "admin";

  const run = (fn: () => Promise<void>) => {
    startTransition(async () => {
      try {
        await fn();
      } catch (err) {
        if (isAuthError(err)) onNeedsLogin();
      }
    });
  };

  const handleReport = () => {
    if (!confirm("Laporkan komentar ini ke admin?")) return;
    run(async () => {
      await reportComment(comment.id, "Konten tidak pantas");
      alert("Laporan berhasil dikirim. Tim kami akan meninjau komentar ini.");
    });
  };

  const handleReplyImageUpload = async (file: File) => {
    if (!currentUserId) {
      onNeedsLogin();
      return;
    }
    try {
      const url = await uploadCommentImageDirect(currentUserId, file);
      setReplyText((c) => `${c}${c ? "\n" : ""}![gambar](${url})`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal upload gambar");
    }
  };

  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === `#comment-${comment.id}`) {
      const el = document.getElementById(`comment-${comment.id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlighted(true);
      const timeout = setTimeout(() => setHighlighted(false), 2500);
      return () => clearTimeout(timeout);
    }
  }, [comment.id]);

  return (
    <div id={`comment-${comment.id}`} className={`glass rounded-lg p-4 transition ${highlighted ? "ring-2 ring-primary" : ""}`}>
      <div className="flex items-center justify-between">
        <Link href={`/profile/${comment.author?.username}`} className="flex items-center gap-2">
          {comment.author?.avatar_url ? (
            <div className="relative h-7 w-7 overflow-hidden rounded-full">
              <Image src={comment.author.avatar_url} alt="" fill className="object-cover" />
            </div>
          ) : (
            <UserCircle size={28} className="text-muted-foreground" />
          )}
          <span className="flex items-center gap-1.5 text-sm font-medium hover:underline">
            {comment.author?.display_name ?? comment.author?.username}
            {isAdminAuthor && <AdminBadge />}
          </span>
        </Link>
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true, locale: idLocale })}
          {comment.is_edited && " · diedit"}
        </span>
      </div>

      {editing ? (
        <div className="mt-2">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={2}
            className="w-full resize-none rounded-md border border-border bg-background p-2 text-sm outline-none"
          />
          <div className="mt-1 flex gap-2">
            <button onClick={() => run(async () => { await editComment(comment.id, editText); setEditing(false); onChanged(); })} className="text-xs text-primary">
              Simpan
            </button>
            <button onClick={() => setEditing(false)} className="text-xs text-muted-foreground">
              Batal
            </button>
          </div>
        </div>
      ) : (
        <div className="prose prose-sm prose-invert mt-1 max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{comment.content}</ReactMarkdown>
        </div>
      )}

      <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
        <button
          onClick={() => {
            const next = !comment.liked_by_me;
            onLikeToggled(comment.id, next);
            toggleLikeComment(comment.id).catch(() => onLikeToggled(comment.id, !next));
          }}
          className="flex items-center gap-1 active:scale-95"
        >
          <Heart size={14} className={comment.liked_by_me ? "fill-red-500 text-red-500" : ""} />
          {comment.like_count}
        </button>
        <button onClick={() => setReplying((v) => !v)} className="flex items-center gap-1">
          <Reply size={14} /> Balas
        </button>
        {isOwner && (
          <>
            <button onClick={() => setEditing(true)} className="flex items-center gap-1">
              <Pencil size={14} /> Edit
            </button>
            <button onClick={() => { if (!confirm("Hapus komentar ini?")) return; run(async () => { await deleteComment(comment.id); onChanged(); }); }} className="flex items-center gap-1">
              <Trash2 size={14} /> Hapus
            </button>
          </>
        )}
        {!isOwner && (
          <button onClick={handleReport} className="flex items-center gap-1">
            <Flag size={14} /> Lapor
          </button>
        )}
      </div>

      {replying && (
        <div className="relative mt-3 pl-4">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Tulis balasan..."
            rows={2}
            className="w-full resize-none rounded-md border border-border bg-background p-2 text-sm outline-none"
          />
          <div className="mt-1 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => { setShowReplyEmoji((v) => !v); setShowReplyGif(false); }} className="text-muted-foreground" title="Emoji">
                <Smile size={16} />
              </button>
              <button onClick={() => { setShowReplyGif((v) => !v); setShowReplyEmoji(false); }} className="text-muted-foreground" title="Pilih GIF">
                <Film size={16} />
              </button>
              <label className="cursor-pointer text-muted-foreground" title="Upload gambar">
                <ImagePlus size={16} />
                <input
                  type="file"
                  accept="image/webp,image/png,image/jpeg,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleReplyImageUpload(file);
                  }}
                />
              </label>
            </div>
            <button
              disabled={pending || !replyText.trim()}
              onClick={() => run(async () => {
                await postComment({ content: replyText, chapterId, mangaId, parentId: comment.id });
                setReplyText("");
                setReplying(false);
                setShowReplyEmoji(false);
                setShowReplyGif(false);
                onChanged();
              })}
              className="text-xs text-primary disabled:opacity-50"
            >
              Kirim Balasan
            </button>
          </div>
          {showReplyEmoji && (
            <div className="absolute bottom-10 left-4 z-10">
              <EmojiPicker onEmojiClick={(e) => setReplyText((c) => c + e.emoji)} />
            </div>
          )}
          {showReplyGif && (
            <div className="absolute bottom-10 left-4 z-10">
              <GifPicker
                onSelect={(url) => setReplyText((c) => `${c}${c ? "\n" : ""}![gif](${url})`)}
                onClose={() => setShowReplyGif(false)}
              />
            </div>
          )}
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-3 space-y-3 border-l border-border pl-4">
          {comment.replies.map((r) => (
            <ReplyItem key={r.id} reply={r} currentUserId={currentUserId} onChanged={onChanged} onNeedsLogin={onNeedsLogin} onLikeToggled={onLikeToggled} />
          ))}
        </div>
      )}
    </div>
  );
}

function ReplyItem({
  reply,
  currentUserId,
  onChanged,
  onNeedsLogin,
  onLikeToggled,
}: {
  reply: Comment;
  currentUserId: string | null;
  onChanged: () => void;
  onNeedsLogin: () => void;
  onLikeToggled: (commentId: string, liked: boolean) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(reply.content);
  const [pending, startTransition] = useTransition();

  const isOwner = currentUserId === reply.user_id;
  const isAdminAuthor = reply.author?.role === "admin";

  const run = (fn: () => Promise<void>) => {
    startTransition(async () => {
      try {
        await fn();
      } catch (err) {
        if (isAuthError(err)) onNeedsLogin();
      }
    });
  };

  const handleReport = () => {
    if (!confirm("Laporkan balasan ini ke admin?")) return;
    run(async () => {
      await reportComment(reply.id, "Konten tidak pantas");
      alert("Laporan berhasil dikirim. Tim kami akan meninjau komentar ini.");
    });
  };

  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === `#comment-${reply.id}`) {
      const el = document.getElementById(`comment-${reply.id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlighted(true);
      const timeout = setTimeout(() => setHighlighted(false), 2500);
      return () => clearTimeout(timeout);
    }
  }, [reply.id]);

  return (
    <div id={`comment-${reply.id}`} className={`rounded-lg transition ${highlighted ? "ring-2 ring-primary" : ""}`}>
      <div className="flex items-center justify-between">
        <Link href={`/profile/${reply.author?.username}`} className="flex items-center gap-2">
          {reply.author?.avatar_url ? (
            <div className="relative h-6 w-6 overflow-hidden rounded-full">
              <Image src={reply.author.avatar_url} alt="" fill className="object-cover" />
            </div>
          ) : (
            <UserCircle size={24} className="text-muted-foreground" />
          )}
          <span className="flex items-center gap-1.5 text-sm font-medium hover:underline">
            {reply.author?.display_name ?? reply.author?.username}
            {isAdminAuthor && <AdminBadge />}
          </span>
        </Link>
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true, locale: idLocale })}
          {reply.is_edited && " · diedit"}
        </span>
      </div>

      {editing ? (
        <div className="mt-2">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={2}
            className="w-full resize-none rounded-md border border-border bg-background p-2 text-sm outline-none"
          />
          <div className="mt-1 flex gap-2">
            <button onClick={() => run(async () => { await editComment(reply.id, editText); setEditing(false); onChanged(); })} className="text-xs text-primary">
              Simpan
            </button>
            <button onClick={() => setEditing(false)} className="text-xs text-muted-foreground">
              Batal
            </button>
          </div>
        </div>
      ) : (
        <div className="prose prose-sm prose-invert mt-1 max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{reply.content}</ReactMarkdown>
        </div>
      )}

      <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
        <button
          onClick={() => {
            const next = !reply.liked_by_me;
            onLikeToggled(reply.id, next);
            toggleLikeComment(reply.id).catch(() => onLikeToggled(reply.id, !next));
          }}
          className="flex items-center gap-1 active:scale-95"
        >
          <Heart size={13} className={reply.liked_by_me ? "fill-red-500 text-red-500" : ""} />
          {reply.like_count}
        </button>
        {isOwner ? (
          <>
            <button onClick={() => setEditing(true)} className="flex items-center gap-1">
              <Pencil size={13} /> Edit
            </button>
            <button onClick={() => { if (!confirm("Hapus balasan ini?")) return; run(async () => { await deleteComment(reply.id); onChanged(); }); }} className="flex items-center gap-1">
              <Trash2 size={13} /> Hapus
            </button>
          </>
        ) : (
          <button onClick={handleReport} className="flex items-center gap-1">
            <Flag size={13} /> Lapor
          </button>
        )}
      </div>
    </div>
  );
}
