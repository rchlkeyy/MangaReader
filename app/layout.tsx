import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LibrarySync } from "@/components/library/library-sync";
import { createClient } from "@/lib/supabase/server";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#b6ff00",
};

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "MangaReader";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  let faviconUrl: string | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("manga").select("favicon_url").single();
    faviconUrl = data?.favicon_url ?? null;
  } catch {
    // biarin fallback default kalau query gagal
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: SITE_NAME,
      template: `%s | ${SITE_NAME}`,
    },
    description: "Baca manga favoritmu dengan pengalaman membaca terbaik.",
    manifest: "/manifest.json",
    icons: faviconUrl ? { icon: faviconUrl } : undefined,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: SITE_URL,
    },
    twitter: {
      card: "summary_large_image",
    },
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        {/* terapkan mode gelap sebelum halaman tampil, supaya tidak berkedip */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <Navbar />
        <LibrarySync />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
