"use client";

import Autoplay from "embla-carousel-autoplay";
import { ArrowLeft, ArrowRight, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import { useWebsiteReducedMotion } from "./website-motion";

type Slide = {
  id: string;
  label: string;
  title: string;
  accent: string;
  description: string;
  link: { label: string; href: string } | null;
  image: string;
  imagePosition: string;
  /** Admin image with no heading/description: show the picture alone. */
  imageOnly?: boolean;
};

/** Admin-managed homepage slide (Platform Settings → স্লাইডার ছবি). */
export type HeroSlideInput = { id: string; image: string; heading: string; description: string };

/** Built-in slides, shown only while the admin has no homepage slide. */
const defaultSlides: Slide[] = [
  {
    id: "baby-care",
    label: "বেবি প্রোডাক্ট",
    title: "ছোট্ট সোনামণির",
    accent: "প্রতিদিনের যত্ন",
    description: "পছন্দের বেবি প্রোডাক্ট বেছে নিন। দাম ও বিস্তারিত দেখে সহজেই অর্ডার করুন।",
    link: { label: "প্রোডাক্ট দেখুন", href: "/products" },
    image: "/assets/hero/baby-care.webp",
    imagePosition: "object-[74%_49%] lg:object-[center_49%]",
  },
  {
    id: "easy-order",
    label: "সহজ অর্ডার",
    title: "পছন্দের পণ্য",
    accent: "সহজেই অর্ডার করুন",
    description: "সরাসরি বা কার্ট থেকে অর্ডার করুন। অ্যাকাউন্ট ছাড়াও অতিথি হিসেবে অর্ডার দিতে পারবেন।",
    link: { label: "ক্যাটালগ দেখুন", href: "#products" },
    image: "/assets/hero/easy-order.webp",
    imagePosition: "object-[73%_51%] lg:object-[center_53%]",
  },
  {
    id: "referral-work",
    label: "কাজ ও রেফারেল",
    title: "কাজ করুন, রেফার করুন",
    accent: "আয় বাড়ান",
    description: "নিজের রেফারেল লিংক শেয়ার করুন। অ্যাডমিন যাচাইয়ের পর কাজের রিওয়ার্ড ব্যালেন্সে যোগ হয়।",
    link: { label: "ফ্রি অ্যাকাউন্ট খুলুন", href: "/sign-up" },
    image: "/assets/hero/referral-work.webp",
    imagePosition: "object-[77%_44%] lg:object-[center_43%]",
  },
];

function toSlide(input: HeroSlideInput, index: number): Slide {
  return {
    id: `admin-${input.id}`,
    label: input.heading || `স্লাইড ${(index + 1).toLocaleString("bn-BD")}`,
    title: input.heading,
    accent: "",
    description: input.description,
    link: null,
    image: input.image,
    imagePosition: "object-center",
    imageOnly: !input.heading && !input.description,
  };
}

const slideDelay = 6000;
const focusClass = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const controlFocus = cn(focusClass, "focus-visible:-outline-offset-2");
const controlClass = `grid size-11 shrink-0 place-items-center rounded-full text-white hover:bg-white/10 active:bg-white/15 disabled:opacity-60 motion-safe:transition-colors md:border md:border-white/25 md:bg-[#062f29]/80 md:hover:bg-[#185347] ${controlFocus}`;

export default function Hero({ slides = [] }: { slides?: HeroSlideInput[] }) {
  const banners = slides.length ? slides.map(toSlide) : defaultSlides;
  const [api, setApi] = useState<CarouselApi>();
  const [active, setActive] = useState(0);
  const [autoplay] = useState(() => Autoplay({ delay: slideDelay, playOnInit: false, stopOnFocusIn: false }));
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const pager = useRef<HTMLDivElement>(null);
  const reduceMotion = useWebsiteReducedMotion();
  // Embla autoplay crashes with a single slide, so only run it with 2+.
  const multiple = banners.length > 1;
  const shouldAutoplay = multiple && !reduceMotion && !paused && !hovered && !focused;

  useEffect(() => {
    if (!api) return;

    const syncSelection = () => {
      const selected = api.selectedScrollSnap();
      const focusedSlide = document.activeElement?.closest("[data-hero-slide]");
      if (focusedSlide && focusedSlide !== api.slideNodes()[selected]) {
        pager.current?.querySelector<HTMLButtonElement>(`[data-banner-index="${selected}"]`)?.focus({ preventScroll: true });
      }
      setActive(selected);
    };

    syncSelection();
    api.on("select", syncSelection);
    api.on("reInit", syncSelection);

    return () => {
      api.off("select", syncSelection);
      api.off("reInit", syncSelection);
    };
  }, [api]);

  useEffect(() => {
    if (!api) return;

    const syncAutoplay = () => {
      if (!multiple) return;
      if (shouldAutoplay) autoplay.play();
      else autoplay.stop();
    };

    syncAutoplay();
    api.on("reInit", syncAutoplay);
    api.on("pointerUp", syncAutoplay);

    return () => {
      api.off("reInit", syncAutoplay);
      api.off("pointerUp", syncAutoplay);
      if (multiple) autoplay.stop();
    };
  }, [api, autoplay, shouldAutoplay, multiple]);

  function goTo(index: number) {
    api?.scrollTo(index, reduceMotion);
    if (multiple) autoplay.reset();
  }

  function moveSlides(direction: "left" | "right") {
    if (!api) return;

    if (direction === "left") api.scrollNext(reduceMotion);
    else api.scrollPrev(reduceMotion);
    if (multiple) autoplay.reset();
  }

  function toggleAutoplay() {
    if (paused) {
      setHovered(false);
      setFocused(false);
    }
    setPaused(!paused);
  }

  return (
    <section aria-labelledby="home-title" className="isolate w-full overflow-hidden border-b border-teal-900/15 bg-[#082f29] text-white">
      <h1 id="home-title" className="sr-only">বেবি প্রোডাক্ট ও রেফারেল প্ল্যাটফর্ম</h1>
      <Carousel
        opts={{ loop: multiple, watchFocus: false, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
        plugins={[autoplay]}
        setApi={setApi}
        aria-label="হোমপেজের ব্যানার"
        aria-roledescription="স্লাইডার"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHovered(false);
        }}
        onKeyDownCapture={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            moveSlides(event.key === "ArrowLeft" ? "left" : "right");
          }
        }}
        onFocusCapture={(event) => setFocused(event.target.matches(":focus-visible"))}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        <CarouselContent className="ml-0 [touch-action:pan-y_pinch-zoom]">
          {banners.map((banner, index) => {
            const selected = index === active;
            return (
              <CarouselItem
                key={banner.id}
                id={`hero-${banner.id}`}
                aria-label={banner.label}
                aria-roledescription="ব্যানার"
                aria-hidden={!selected}
                data-hero-slide
                className="flex pl-0"
              >
                <div className="relative flex min-h-[32rem] w-full items-end overflow-hidden bg-[#082f29] pb-[5.5rem] pt-[13rem] sm:min-h-[32.5rem] sm:pt-[14rem] lg:min-h-[clamp(29rem,37vw,35rem)] lg:items-center lg:pb-24 lg:pt-14">
                  {banner.imageOnly ? (
                    // Admin picture with no text: shown whole (never cropped) over a blurred
                    // copy of itself, kept clear of the slider controls at the bottom.
                    <div className="absolute inset-0">
                      <Image src={banner.image} alt="" aria-hidden="true" fill sizes="10vw" className="scale-110 object-cover opacity-50 blur-2xl" />
                      <div className="absolute inset-x-0 top-0 bottom-[4.75rem] lg:bottom-[5.5rem]">
                        <Image
                          src={banner.image}
                          alt={banner.label}
                          fill
                          priority={index === 0}
                          sizes="100vw"
                          className="object-contain"
                        />
                      </div>
                    </div>
                  ) : (
                    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[59%] lg:inset-0 lg:h-full">
                      <Image
                        src={banner.image}
                        alt=""
                        fill
                        priority={index === 0}
                        sizes="(max-width: 1023px) 960px, (max-width: 1279px) 1400px, 100vw"
                        className={cn("object-cover", banner.imagePosition)}
                      />
                    </div>
                  )}
                  {!banner.imageOnly && <>
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,46,39,0.02)_12%,rgba(7,46,39,0.16)_27%,rgba(7,46,39,0.78)_43%,#082f29_59%)] lg:bg-[linear-gradient(90deg,#082f29_0%,rgba(8,47,41,0.98)_25%,rgba(8,47,41,0.89)_39%,rgba(8,47,41,0.48)_55%,rgba(8,47,41,0.04)_75%)]" />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#062e28]/40 via-transparent to-transparent lg:block" />
                  </>}

                  {!banner.imageOnly && <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="max-w-md lg:max-w-[34rem]">
                      <p className="mb-2 text-sm font-semibold text-[#bdf0d8] sm:text-base">{banner.label}</p>
                      {banner.title && (
                        <h2 className="text-balance text-[clamp(2.125rem,4.3vw,3.75rem)] font-bold leading-[1.13] tracking-tight">
                          <span className="block">{banner.title}</span>
                          {banner.accent && <span className="block text-[#bdf0d8]">{banner.accent}</span>}
                        </h2>
                      )}
                      {banner.description && (
                        <p className="mt-3 max-w-[28rem] text-[1rem] leading-relaxed text-[#f3f7ef] sm:mt-4 sm:text-lg">
                          {banner.description}
                        </p>
                      )}
                      {banner.link && <Link
                        href={banner.link.href}
                        tabIndex={selected ? undefined : -1}
                        className={`group mt-5 inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-xl bg-[#ddf8e9] px-4 py-2 text-base font-bold text-[#113d32] shadow-sm hover:bg-white motion-safe:transition-colors sm:mt-6 sm:px-5 ${focusClass}`}
                      >
                        {banner.link.label}
                        <ChevronRight aria-hidden="true" className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                      </Link>}
                    </div>
                  </div>}
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto flex max-w-7xl justify-center px-2 pb-4 min-[320px]:px-3 md:px-6 lg:px-8 lg:pb-6">
            <div
              role="group"
              aria-label="ব্যানার নিয়ন্ত্রণ"
              className="pointer-events-auto inline-flex max-w-full items-center gap-1 rounded-full border border-white/20 bg-[#103f36] p-1 shadow-md shadow-black/15 md:flex md:w-full md:justify-between md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none"
            >
              <div ref={pager} role="group" aria-label="ব্যানার বেছে নিন" className="flex min-w-0 items-center md:shrink-0 md:gap-1 md:rounded-full md:border md:border-white/20 md:bg-[#062f29]/80 md:p-1">
                {banners.map((banner, index) => (
                  <button
                    key={banner.id}
                    type="button"
                    data-banner-index={index}
                    aria-label={`${banner.label} ব্যানার দেখুন`}
                    aria-controls={`hero-${banner.id}`}
                    aria-current={index === active ? "true" : undefined}
                    onClick={() => goTo(index)}
                    disabled={!api}
                    className={cn(
                      "inline-flex min-h-11 w-11 min-w-8 items-center justify-center gap-2 rounded-full text-sm font-semibold text-[#e5f4ed] hover:bg-white/10 md:w-auto md:min-w-11 md:px-3.5",
                      index === active && "text-white md:bg-white/15",
                      controlFocus,
                    )}
                  >
                    <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full bg-white/55 motion-safe:transition-[width,background-color]", index === active && "w-5 bg-[#bdf0d8] md:w-1.5")} />
                    <span className="hidden whitespace-nowrap md:inline">{banner.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex shrink-0 items-center border-l border-white/20 pl-1 md:gap-2 md:border-0 md:pl-0">
                <button type="button" aria-label="ব্যানার বামে সরান" disabled={!api} onClick={() => moveSlides("left")} className={controlClass}>
                  <ArrowLeft aria-hidden="true" className="size-[1.125rem]" />
                </button>
                <button type="button" aria-label="ব্যানার ডানে সরান" disabled={!api} onClick={() => moveSlides("right")} className={controlClass}>
                  <ArrowRight aria-hidden="true" className="size-[1.125rem]" />
                </button>
                {!reduceMotion && (
                  <button
                    type="button"
                    aria-label={paused ? "ব্যানারের অটোপ্লে চালু করুন" : "ব্যানারের অটোপ্লে থামান"}
                    title={paused ? "অটোপ্লে চালু করুন" : "অটোপ্লে থামান"}
                    disabled={!api}
                    onClick={toggleAutoplay}
                    className={controlClass}
                  >
                    {paused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        <p role="status" aria-live={shouldAutoplay ? "off" : "polite"} className="sr-only">{banners[active].label} ব্যানার</p>
      </Carousel>
    </section>
  );
}
