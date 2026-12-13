import { getManga } from "@/actions/manga";
import { getArtworks } from "@/actions/artworks";
import { ArtworkView } from "@/components/manga/artwork-view";

export const metadata = { title: "Artwork" };

export default async function ArtworkPage() {
  const manga = await getManga();
  const artworks = await getArtworks(manga.id);

  return <ArtworkView mangaTitle={manga.title} artworks={artworks} />;
}
