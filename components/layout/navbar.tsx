"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  UserCircle,
  ShieldCheck,
  Heart,
  MessageCircle,
} from "lucide-react";
import type { Profile } from "@/types/database";
import { cn } from "@/lib/utils/cn";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const TRAKTEER_URL = process.env.NEXT_PUBLIC_TRAKTEER_URL || "https://trakteer.id/";
const DISCORD_URL = process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/";

const LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/chapters", label: "Daftar Chapter" },
  { href: "/artwork", label: "Artwork" },
  { href: "/bookmarks", label: "Bookmark" },
  { href: "/history", label: "Riwayat" },
];

export function Navbar() {
  const supabase = createClient();
  const pathname = usePathname();
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [open, setOpen] = useState(false);

  const loadProfile = async (uid: string) => {
    const { data } = await supabase.from("profiles").select("*").eq("id", uid).single();
    setProfile(data);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user?.id ?? null);
      if (user) loadProfile(user.id);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
      if (session?.user) loadProfile(session.user.id);
      else setProfile(null);
    });

    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase]);

  // tutup menu mobile setiap pindah halaman
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isLoggedIn = !!userId;
  const displayName = profile?.display_name ?? profile?.username ?? "Akun";
  const isReader = pathname.startsWith("/chapter/");

  const handleLogout = () => {
    if (confirm("Yakin mau keluar?")) {
      supabase.auth.signOut();
      setUserId(null);
      setProfile(null);
    }
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const pill =
    "inline-flex items-center gap-1.5 rounded-full border-2 border-current px-3.5 py-1.5 text-sm font-bold transition hover:border-transparent hover:bg-block hover:text-blocktext";

  return (
    <header
      className={cn(
        "z-50 border-b-[3px] border-ink bg-lime text-black dark:border-lime dark:bg-jet dark:text-white",
        // di halaman baca, navbar ikut tergulung supaya toolbar reader yang menempel di atas
        isReader ? "relative" : "sticky top-0"
      )}
    >
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={cn(
                "px-2.5 py-1 text-sm font-bold transition",
                isActive(l.href) ? "bg-block text-blocktext" : "hover:underline hover:decoration-2 hover:underline-offset-4"
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle className={cn(pill, "h-9 w-9 !p-0")} />
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(pill, "h-9 w-9 justify-center !p-0")}
            aria-label="Discord"
            title="Discord"
          >
            <MessageCircle size={16} />
          </a>
          <a href={TRAKTEER_URL} target="_blank" rel="noopener noreferrer" className={pill}>
            <Heart size={14} className="fill-current" /> Support
          </a>
          {profile?.role === "admin" && (
            <Link href="/admin/dashboard" className={cn(pill, "border-transparent bg-block text-blocktext hover:bg-paper hover:text-ink")}>
              <LayoutDashboard size={14} /> Admin
            </Link>
          )}
          {isLoggedIn ? (
            <>
              <Link href={profile ? `/profile/${profile.username}` : "#"} className={cn(pill, "pl-1.5")}>
                {profile?.avatar_url ? (
                  <span className="relative h-6 w-6 overflow-hidden rounded-full border-2 border-current">
                    <Image src={profile.avatar_url} alt="" fill className="object-cover" />
                  </span>
                ) : (
                  <UserCircle size={22} />
                )}
                <span className="max-w-[8rem] truncate">{displayName}</span>
                {profile?.role === "admin" && <ShieldCheck size={13} aria-label="Admin" />}
              </Link>
              <button
                onClick={handleLogout}
                className={cn(pill, "h-9 w-9 justify-center !p-0")}
                aria-label="Keluar"
                title="Keluar"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <Link href="/login" className="rounded-full border-2 border-transparent bg-block px-5 py-1.5 text-sm font-bold text-blocktext transition hover:bg-paper hover:text-ink">
              Masuk
            </Link>
          )}
        </div>

        <button
          className="ml-auto grid h-10 w-10 place-items-center border-2 border-current lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Tutup menu" : "Buka menu"}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b-[3px] border-ink bg-lime px-4 pb-6 pt-2 text-black dark:border-lime dark:bg-jet dark:text-white lg:hidden animate-fade-in">
          <div className="flex flex-col">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={cn(
                  "-mx-2 border-b-2 border-current/20 px-2 py-3 font-display text-3xl font-extrabold leading-none",
                  isActive(l.href) && "bg-block text-blocktext"
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <ThemeToggle withLabel className={pill} />
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className={pill}>
              <MessageCircle size={15} /> Discord
            </a>
            <a href={TRAKTEER_URL} target="_blank" rel="noopener noreferrer" className={pill}>
              <Heart size={14} className="fill-current" /> Support
            </a>
            {profile?.role === "admin" && (
              <Link href="/admin/dashboard" className={cn(pill, "bg-block text-blocktext")}>
                <LayoutDashboard size={15} /> Admin
              </Link>
            )}
            {isLoggedIn ? (
              <>
                <Link href={profile ? `/profile/${profile.username}` : "#"} className={pill}>
                  <UserCircle size={16} /> Profil Saya
                </Link>
                <button onClick={handleLogout} className={pill}>
                  <LogOut size={15} /> Keluar
                </button>
              </>
            ) : (
              <Link href="/login" className="rounded-full border-2 border-transparent bg-block px-6 py-2 text-sm font-bold text-blocktext">
                Masuk
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
