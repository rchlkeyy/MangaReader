export function Footer() {
  return (
    <footer className="border-t border-border py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} MangaReader. All rights reserved.</p>
        <p>Dibuat dengan :heart: .</p>
      </div>
    </footer>
  );
}
