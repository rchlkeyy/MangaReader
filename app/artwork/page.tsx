import { getManga } from "@/actions/manga";
import { getArtworks } from "@/actions/artworks";
import { ArtworkGallery } from "@/components/manga/artwork-gallery";

export const metadata = { title: "Artwork" };

export default async function ArtworkPage() {
  const manga = await getManga();
  const artworks = await getArtworks(manga.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-bold">Artwork</h1>
      <p className="mb-6 text-sm text-muted-foreground">Ilustrasi dan artwork dari author {manga.title}.</p>
      <ArtworkGallery artworks={artworks} />
    </div>
  );
}
