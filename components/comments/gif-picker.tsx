"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";

interface GiphyResult {
  id: string;
  images: {
    fixed_height_small: { url: string };
    original: { url: string };
  };
}

export function GifPicker({ onSelect, onClose }: { onSelect: (url: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GiphyResult[]>([]);
  const [loading, setLoading] = useState(false);

  const apiKey = process.env.NEXT_PUBLIC_GIPHY_API_KEY;

  useEffect(() => {
    if (!apiKey) return;
    const timeout = setTimeout(async () => {
      setLoading(true);
      const endpoint = query.trim()
        ? `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${encodeURIComponent(query)}&limit=20&rating=pg-13`
        : `https://api.giphy.com/v1/gifs/trending?api_key=${apiKey}&limit=20&rating=pg-13`;
      try {
        const res = await fetch(endpoint);
        const data = await res.json();
        setResults(data.data ?? []);
      } catch {
        setResults([]);
      }
      setLoading(false);
    }, 400);
    return () => clearTimeout(timeout);
  }, [query, apiKey]);

  if (!apiKey) {
    return (
      <div className="glass w-72 rounded-lg p-3 text-xs text-muted-foreground">
        Fitur GIF belum aktif. Admin perlu isi <code>NEXT_PUBLIC_GIPHY_API_KEY</code> (gratis & instan di
        developers.giphy.com, cukup daftar pakai email) di environment variable.
      </div>
    );
  }

  return (
    <div className="glass w-80 rounded-lg p-3 shadow-xl">
      <div className="relative mb-2">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari GIF..."
          className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-2 text-sm outline-none"
        />
      </div>
      <div className="grid max-h-64 grid-cols-2 gap-1.5 overflow-y-auto">
        {loading && <p className="col-span-2 py-4 text-center text-xs text-muted-foreground">Memuat...</p>}
        {!loading &&
          results.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                onSelect(r.images.original.url);
                onClose();
              }}
              className="overflow-hidden rounded-md"
            >
              <img src={r.images.fixed_height_small.url} alt="" className="h-24 w-full object-cover" />
            </button>
          ))}
        {!loading && results.length === 0 && (
          <p className="col-span-2 py-4 text-center text-xs text-muted-foreground">Tidak ada hasil.</p>
        )}
      </div>
    </div>
  );
}
