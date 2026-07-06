export function Footer() {
  return (
    <footer className="border-t border-border py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} MangaReader. Semua chapter milik pemilik hak cipta masing-masing.</p>
        <p>Dibuat dengan Next.js, Supabase, dan secangkir kopi.</p>
      </div>
    </footer>
  );
}
