"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import {
  BookOpen,
  Bookmark,
  History,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  UserCircle,
  ShieldCheck,
  Heart,
  Home,
  MessageCircle,
  ImageIcon,
} from "lucide-react";
import type { Profile } from "@/types/database";

const TRAKTEER_URL = process.env.NEXT_PUBLIC_TRAKTEER_URL || "https://trakteer.id/";
const DISCORD_URL = process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/";

export function Navbar() {
  const supabase = createClient();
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

  const isLoggedIn = !!userId;
  const displayName = profile?.display_name ?? profile?.username ?? "Akun";

  const handleLogout = () => {
    if (confirm("Yakin mau keluar?")) {
      supabase.auth.signOut();
      setUserId(null);
      setProfile(null);
    }
  };

  const links = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/chapters", label: "Daftar Chapter", icon: BookOpen },
    { href: "/artwork", label: "Artwork", icon: ImageIcon },
    { href: "/bookmarks", label: "Bookmark", icon: Bookmark },
    { href: "/history", label: "Riwayat", icon: History },
  ];

  return (
    <header className="sticky top-0 z-50 glass">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
              <l.icon size={16} /> {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted">
            <MessageCircle size={15} /> Discord
          </a>
          <a href={TRAKTEER_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-md bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition hover:bg-primary/20">
            <Heart size={15} className="fill-primary" /> Support
          </a>
          {profile?.role === "admin" && (
            <Link href="/admin/dashboard" className="flex items-center gap-1.5 rounded-md bg-primary/10 px-3 py-1.5 text-sm text-primary">
              <LayoutDashboard size={15} /> Admin
            </Link>
          )}
          {isLoggedIn ? (
            <>
              <Link href={profile ? `/profile/${profile.username}` : "#"} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                {profile?.avatar_url ? (
                  <div className="relative h-6 w-6 overflow-hidden rounded-full">
                    <Image src={profile.avatar_url} alt="" fill className="object-cover" />
                  </div>
                ) : (
                  <UserCircle size={20} />
                )}
                {displayName}
                {profile?.role === "admin" && (
                  <span className="flex items-center gap-0.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                    <ShieldCheck size={10} /> Admin
                  </span>
                )}
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted">
                <LogOut size={15} /> Keluar
              </button>
            </>
          ) : (
            <Link href="/login" className="rounded-md bg-gradient-to-r from-primary to-accent px-4 py-1.5 text-sm font-medium text-black">
              Masuk
            </Link>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border px-4 py-3 md:hidden animate-fade-in">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex items-center gap-2 py-2 text-sm">
              <l.icon size={16} /> {l.label}
            </Link>
          ))}
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 py-2 text-sm">
            <MessageCircle size={16} /> Discord
          </a>
          <a href={TRAKTEER_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 py-2 text-sm text-primary">
            <Heart size={16} className="fill-primary" /> Support
          </a>
          {profile?.role === "admin" && (
            <Link href="/admin/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2 text-sm text-primary">
              <LayoutDashboard size={16} /> Admin
            </Link>
          )}
          {isLoggedIn ? (
            <>
              <Link href={profile ? `/profile/${profile.username}` : "#"} onClick={() => setOpen(false)} className="flex items-center gap-2 py-2 text-sm">
                <UserCircle size={16} /> Profil Saya
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-2 py-2 text-sm">
                <LogOut size={16} /> Keluar
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-primary">
              Masuk
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
