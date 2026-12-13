import Link from "next/link";

const TRAKTEER_URL = process.env.NEXT_PUBLIC_TRAKTEER_URL || "https://trakteer.id/";
const DISCORD_URL = process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/";

export function Footer() {
  return (
    <footer className="border-t-[3px] border-lime bg-jet text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          <Link href="/chapters" className="hover:text-lime">Daftar Chapter</Link>
          <Link href="/artwork" className="hover:text-lime">Artwork</Link>
          <Link href="/comments" className="hover:text-lime">Komentar</Link>
          <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="hover:text-lime">Discord</a>
          <a href={TRAKTEER_URL} target="_blank" rel="noopener noreferrer" className="hover:text-lime">Support</a>
        </nav>
        <p className="text-white/60">© 2026. All rights reserved.</p>
      </div>
    </footer>
  );
}
