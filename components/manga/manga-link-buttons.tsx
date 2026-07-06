import { Music, Share2, Video, Link as LinkIcon } from "lucide-react";
import type { MangaLink } from "@/types/database";

const ICONS: Record<string, any> = {
  music: Music,
  share2: Share2,
  video: Video,
  link: LinkIcon,
};

export function MangaLinkButtons({ links }: { links: MangaLink[] }) {
  if (!links.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => {
        const Icon = ICONS[link.icon] ?? LinkIcon;
        return (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm transition hover:bg-muted"
          >
            <Icon size={15} /> {link.label}
          </a>
        );
      })}
    </div>
  );
}
