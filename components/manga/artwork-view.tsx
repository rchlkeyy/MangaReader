import { ArtworkGallery } from "@/components/manga/artwork-gallery";
import { Burst } from "@/components/ui/burst";
import { VfxField } from "@/components/vfx/vfx-field";
import type { Artwork } from "@/types/database";

export function ArtworkView({ mangaTitle, artworks }: { mangaTitle: string; artworks: Artwork[] }) {
  return (
    <div className="theme-lime relative isolate min-h-screen overflow-hidden">
      <VfxField count={4} />
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:pt-12">
        <header className="mb-8 flex items-center justify-between gap-4 sm:mb-10">
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(3rem,11vw,5.5rem)] font-extrabold leading-[0.9] tracking-tight">
              Artwork
            </h1>
            <p className="mt-3 max-w-md text-sm font-semibold sm:text-base">
              Ilustrasi dan artwork dari author {mangaTitle}.
            </p>
          </div>
          {artworks.length > 0 && (
            <Burst tone="ink" seed={11} className="h-28 w-28 shrink-0 rotate-6 sm:h-40 sm:w-40">
              <span
                className={`block font-display font-extrabold leading-none ${
                  artworks.length > 999 ? "text-xl sm:text-3xl" : "text-3xl sm:text-5xl"
                }`}
              >
                {artworks.length}
              </span>
              <span className="mt-0.5 block text-[8px] font-bold leading-none sm:text-[11px]">ARTWORK</span>
            </Burst>
          )}
        </header>

        <ArtworkGallery artworks={artworks} />
      </div>
    </div>
  );
}
