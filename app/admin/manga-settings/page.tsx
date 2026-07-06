import { getManga } from "@/actions/manga";
import { MangaSettingsForm } from "@/components/admin/manga-settings-form";

export default async function AdminMangaSettingsPage() {
  const manga = await getManga();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Informasi Manga</h1>
      <MangaSettingsForm manga={manga} />
    </div>
  );
}
