import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className="flex items-center gap-2 border-[3px] border-ink bg-lime px-3 py-2 text-black shadow-sticker-white">
        <Spinner size={18} />
        <span className="text-xs font-bold">Memuat...</span>
      </div>
    </div>
  );
}
