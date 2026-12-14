import { Burst } from "@/components/ui/burst";
import { VfxField } from "@/components/vfx/vfx-field";

/** Kerangka halaman bertema lime: judul besar, badge hitung, dan elemen VFX di ruang kosong. */
export function PageShell({
  title,
  subtitle,
  count,
  countLabel,
  seed = 5,
  children,
}: {
  title: string;
  subtitle?: string;
  count?: number;
  countLabel?: string;
  seed?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="theme-lime relative isolate min-h-[calc(100vh-3.5rem)] overflow-hidden">
      <VfxField count={3} />
      <div className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:pt-12">
        <header className="mb-8 flex items-center justify-between gap-4 sm:mb-10">
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(3rem,11vw,5.5rem)] font-extrabold leading-[0.9] tracking-tight">
              {title}
            </h1>
            {subtitle && <p className="mt-3 max-w-md text-sm font-semibold sm:text-base">{subtitle}</p>}
          </div>
          {count !== undefined && count > 0 && countLabel && (
            <Burst tone="ink" seed={seed} className="h-28 w-28 shrink-0 rotate-6 sm:h-40 sm:w-40">
              <span
                className={`block font-display font-extrabold leading-none ${
                  count > 999 ? "text-xl sm:text-3xl" : "text-3xl sm:text-5xl"
                }`}
              >
                {count}
              </span>
              <span className="mt-0.5 block text-[8px] font-bold leading-none sm:text-[11px]">{countLabel}</span>
            </Burst>
          )}
        </header>
        {children}
      </div>
    </div>
  );
}
