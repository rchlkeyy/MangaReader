import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className="glass flex items-center gap-2 rounded-full px-3 py-2 shadow-lg">
        <Spinner size={18} />
        <span className="text-xs text-muted-foreground">Memuat...</span>
      </div>
    </div>
  );
}
