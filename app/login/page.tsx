"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Chrome } from "lucide-react";

export default function LoginPage() {
  const supabase = createClient();
  const [error, setError] = useState<string | null>(null);

  const signInWithGoogle = async () => {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
    if (error) setError(error.message);
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass w-full max-w-sm rounded-lg p-8 animate-slide-up">
        <h1 className="mb-1 text-2xl font-bold">Masuk</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Lanjutkan membaca dan berdiskusi.
        </p>

        <button
          onClick={signInWithGoogle}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium transition hover:bg-muted"
        >
          <Chrome size={18} /> Lanjutkan dengan Google
        </button>

        {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
      </div>
    </div>
  );
}
