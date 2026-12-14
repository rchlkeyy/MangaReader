"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Status login di sisi browser. `ready` = sudah dicek (sebelum itu jangan menganggap pengunjung sebagai tamu).
 * Memakai sesi lokal (tanpa request jaringan) supaya cepat; aksi server tetap memvalidasi sendiri.
 */
export function useAuthUser() {
  const [state, setState] = useState<{ ready: boolean; userId: string | null }>({ ready: false, userId: null });

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setState({ ready: true, userId: data.session?.user?.id ?? null });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setState({ ready: true, userId: session?.user?.id ?? null });
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
