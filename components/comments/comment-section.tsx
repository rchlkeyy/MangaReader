"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import EmojiPicker from "emoji-picker-react";
import { createClient } from "@/lib/supabase/client";
import {
  postComment,
  editComment,
  deleteComment,
  toggleLikeComment,
  reportComment,
  getComments,
} from "@/actions/comments";
import type { Comment } from "@/types/database";
import { Heart, Reply, Pencil, Trash2, Flag, Smile, Send, UserCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id as idLocale } from "date-fns/locale";

export function CommentSection({ chapterId, mangaId }: { chapterId?: string; mangaId?: string }) {
  const supabase = createClient();
  const [comments, setComments] = useState<Comment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [newComment, setNewComment] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const load = async (p = 1) => {
    const res = await getComments({ chapterId, mangaId, page: p });
    setComments(res.comments as Comment[]);
    setTotal(res.total);
  };

  useEffect(() => {
    load(page);
    supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? null));
  }, [chapterId, mangaId, page]);

  // realtime updates
  useEffect(() => {
    const channel = supabase
      .channel(`comments-${chapterId ?? mangaId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "comments" },
        () => load(page)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId, mangaId, page]);

  const submit = () => {
    if (!newComment.trim()) return;
    startTransition(async () => {
      await postComment({ content: newComment, chapterId, mangaId });
      setNewComment("");
      setShowEmoji(false);
      load(page);
    });
  };

  return (
    <div>
      <h3 className="mb-4 text-lg font-bold">Komentar ({total})</h3>

      <div className="glass mb-6 rounded-lg p-3">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Tulis komentar... (markdown & @mention didukung)"
          rows={3}
          className="w-full resize-none bg-transparent text-sm outline-none"
        />
        <div className="relative flex items-center justify-between">
          <button onClick={() => setShowEmoji((v) => !v)} className="text-muted-foreground">
            <Smile size={18} />
          </button>
          {showEmoji && (
            <div className="absolute bottom-8 left-0 z-10">
              <EmojiPicker onEmojiClick={(e) => setNewComment((c) => c + e.emoji)} />
            </div>
          )}
          <button
            onClick={submit}
            disabled={pending || !newComment.trim()}
            className="flex items-center gap-1.5 rounded-md bg-gradient-to-r from-primary to-accent px-4 py-1.5 text-sm text-white disabled:opacity-50"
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
            onChanged={() => load(page)}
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
}: {
  comment: Comment;
  currentUserId: string | null;
  chapterId?: string;
  mangaId?: string;
  onChanged: () => void;
}) {
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [pending, startTransition] = useTransition();

  const isOwner = currentUserId === comment.user_id;

  return (
    <div className="glass rounded-lg p-4">
      <div className="flex items-center justify-between">
        <Link href={`/profile/${comment.author?.username}`} className="flex items-center gap-2">
          {comment.author?.avatar_url ? (
            <div className="relative h-7 w-7 overflow-hidden rounded-full">
              <Image src={comment.author.avatar_url} alt="" fill className="object-cover" />
            </div>
          ) : (
            <UserCircle size={28} className="text-muted-foreground" />
          )}
          <span className="text-sm font-medium hover:underline">
            {comment.author?.display_name ?? comment.author?.username}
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
            <button
              onClick={() =>
                startTransition(async () => {
                  await editComment(comment.id, editText);
                  setEditing(false);
                  onChanged();
                })
              }
              className="text-xs text-primary"
            >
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
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await toggleLikeComment(comment.id);
              onChanged();
            })
          }
          className="flex items-center gap-1"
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
            <button
              onClick={() =>
                startTransition(async () => {
                  await deleteComment(comment.id);
                  onChanged();
                })
              }
              className="flex items-center gap-1"
            >
              <Trash2 size={14} /> Hapus
            </button>
          </>
        )}
        {!isOwner && (
          <button
            onClick={() =>
              startTransition(async () => {
                await reportComment(comment.id, "Konten tidak pantas");
              })
            }
            className="flex items-center gap-1"
          >
            <Flag size={14} /> Lapor
          </button>
        )}
      </div>

      {replying && (
        <div className="mt-3 pl-4">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Tulis balasan..."
            rows={2}
            className="w-full resize-none rounded-md border border-border bg-background p-2 text-sm outline-none"
          />
          <button
            disabled={pending || !replyText.trim()}
            onClick={() =>
              startTransition(async () => {
                await postComment({ content: replyText, chapterId, mangaId, parentId: comment.id });
                setReplyText("");
                setReplying(false);
                onChanged();
              })
            }
            className="mt-1 text-xs text-primary disabled:opacity-50"
          >
            Kirim Balasan
          </button>
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-3 space-y-3 border-l border-border pl-4">
          {comment.replies.map((r) => (
            <ReplyItem
              key={r.id}
              reply={r}
              currentUserId={currentUserId}
              onChanged={onChanged}
            />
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
}: {
  reply: Comment;
  currentUserId: string | null;
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(reply.content);
  const [pending, startTransition] = useTransition();

  const isOwner = currentUserId === reply.user_id;

  return (
    <div>
      <div className="flex items-center justify-between">
        <Link href={`/profile/${reply.author?.username}`} className="flex items-center gap-2">
          {reply.author?.avatar_url ? (
            <div className="relative h-6 w-6 overflow-hidden rounded-full">
              <Image src={reply.author.avatar_url} alt="" fill className="object-cover" />
            </div>
          ) : (
            <UserCircle size={24} className="text-muted-foreground" />
          )}
          <span className="text-sm font-medium hover:underline">{reply.author?.display_name ?? reply.author?.username}</span>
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
            <button
              onClick={() =>
                startTransition(async () => {
                  await editComment(reply.id, editText);
                  setEditing(false);
                  onChanged();
                })
              }
              className="text-xs text-primary"
            >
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
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await toggleLikeComment(reply.id);
              onChanged();
            })
          }
          className="flex items-center gap-1"
        >
          <Heart size={13} className={reply.liked_by_me ? "fill-red-500 text-red-500" : ""} />
          {reply.like_count}
        </button>
        {isOwner ? (
          <>
            <button onClick={() => setEditing(true)} className="flex items-center gap-1">
              <Pencil size={13} /> Edit
            </button>
            <button
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await deleteComment(reply.id);
                  onChanged();
                })
              }
              className="flex items-center gap-1"
            >
              <Trash2 size={13} /> Hapus
            </button>
          </>
        ) : (
          <button
            onClick={() =>
              startTransition(async () => {
                await reportComment(reply.id, "Konten tidak pantas");
              })
            }
            className="flex items-center gap-1"
          >
            <Flag size={13} /> Lapor
          </button>
        )}
      </div>
    </div>
  );
}
