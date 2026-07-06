"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

let cachedIconUrl: string | null | undefined = undefined;

export function Spinner({ size = 20, className = "" }: { size?: number; className?: string }) {
  const [iconUrl, setIconUrl] = useState<string | null | undefined>(cachedIconUrl);

  useEffect(() => {
    if (cachedIconUrl !== undefined) return;
    const supabase = createClient();
    supabase
      .from("manga")
      .select("loading_icon_url")
      .single()
      .then(({ data }) => {
        cachedIconUrl = data?.loading_icon_url ?? null;
        setIconUrl(cachedIconUrl);
      });
  }, []);

  if (iconUrl) {
    return (
      <div className={`relative inline-block animate-spin ${className}`} style={{ width: size, height: size }}>
        <Image src={iconUrl} alt="Loading" fill className="object-contain" />
      </div>
    );
  }

  return <Loader2 size={size} className={`animate-spin ${className}`} />;
}
