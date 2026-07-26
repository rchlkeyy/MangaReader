import { getManga } from "@/actions/manga";
import { getArtworks } from "@/actions/artworks";
import { ArtworkAdminManager } from "@/components/admin/artwork-admin-manager";

export default async function AdminArtworkPage() {
  const manga = await getManga();
  const artworks = await getArtworks(manga.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Kelola Artwork</h1>
      <ArtworkAdminManager mangaId={manga.id} initialArtworks={artworks} />
    </div>
  );
}
