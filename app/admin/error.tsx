"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const isDuplicate = error.message?.toLowerCase().includes("duplicate");

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-20 text-center">
      <AlertTriangle size={40} className="text-red-500" />
      <h2 className="text-lg font-bold">Terjadi kesalahan</h2>
      <p className="text-sm text-muted-foreground">
        {isDuplicate
          ? "Nomor chapter ini sudah dipakai. Coba pakai nomor lain, atau cek Kelola Chapter dulu."
          : "Ada masalah pas memproses permintaan ini. Coba lagi, atau refresh halaman."}
      </p>
      <button
        onClick={reset}
        className="flex items-center gap-2 rounded-md bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        <RotateCcw size={15} /> Coba Lagi
      </button>
    </div>
  );
}
