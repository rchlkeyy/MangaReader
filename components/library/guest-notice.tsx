import Link from "next/link";
import { LogIn } from "lucide-react";

/** Pemberitahuan untuk pengunjung yang belum login: data tersimpan di browser ini saja. */
export function GuestNotice({ what, redirect }: { what: string; redirect: string }) {
  return (
    <div className="sticker mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-4 text-sm font-semibold">
      <p className="min-w-0 flex-1 basis-60">
        Kamu belum login, jadi {what} disimpan di browser ini saja. Masuk supaya tersimpan di akun dan bisa
        dibuka dari perangkat lain.
      </p>
      <Link
        href={`/login?redirect=${redirect}`}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-transparent bg-block px-4 py-1.5 font-bold text-blocktext transition hover:bg-paper hover:text-ink hover:border-ink"
      >
        <LogIn size={14} /> Masuk
      </Link>
    </div>
  );
}
