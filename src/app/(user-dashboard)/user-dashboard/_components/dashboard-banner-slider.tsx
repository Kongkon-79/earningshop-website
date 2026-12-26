"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { DashboardBanner } from "@/lib/backend-banners";
import { cn } from "@/lib/utils";

/** Product slide banner at the top of the member dashboard (client spec). */
export default function DashboardBannerSlider({ banners }: { banners: DashboardBanner[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), 5000);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (!count) return null;
  const go = (step: number) => setIndex((current) => (current + step + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="অফার ও প্রোডাক্ট ব্যানার"
      className="relative overflow-hidden rounded-2xl bg-slate-900"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[12/5] w-full">
        {banners.map((banner, i) => (
          <div
            key={banner._id}
            aria-hidden={i !== index}
            className={cn("absolute inset-0 transition-opacity duration-700", i === index ? "opacity-100" : "opacity-0")}
          >
            {/* Blurred copy fills any gap; the real image is shown whole (never cropped). */}
            <Image src={banner.image!} alt="" aria-hidden="true" fill sizes="10vw" className="scale-110 object-cover opacity-60 blur-xl" />
            <Image src={banner.image!} alt={banner.heading ?? ""} fill priority={i === 0} sizes="(min-width: 1024px) 70vw, 100vw" className="object-contain" />
            {(banner.heading || banner.description) && (
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4 text-white sm:p-6">
                {banner.heading && <p className="text-lg font-bold sm:text-2xl">{banner.heading}</p>}
                {banner.description && <p className="mt-1 line-clamp-2 max-w-xl text-sm text-slate-100">{banner.description}</p>}
              </div>
            )}
          </div>
        ))}
      </div>
      {count > 1 && (
        <>
          <button type="button" aria-label="আগের ব্যানার" onClick={() => go(-1)} className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-900 hover:bg-white">
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" aria-label="পরের ব্যানার" onClick={() => go(1)} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-900 hover:bg-white">
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
          <div className="absolute bottom-2 right-3 flex gap-1.5">
            {banners.map((banner, i) => (
              <button
                key={banner._id}
                type="button"
                aria-label={`ব্যানার ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn("h-2 rounded-full transition-all", i === index ? "w-5 bg-white" : "w-2 bg-white/60")}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
