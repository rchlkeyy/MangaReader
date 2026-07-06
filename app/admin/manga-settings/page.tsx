import { getManga } from "@/actions/manga";
import { getMangaLinks } from "@/actions/manga-links";
import { MangaSettingsForm } from "@/components/admin/manga-settings-form";

export default async function AdminMangaSettingsPage() {
  const manga = await getManga();
  const links = await getMangaLinks(manga.id);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Informasi Manga</h1>
      <MangaSettingsForm manga={manga} links={links} />
    </div>
  );
}
