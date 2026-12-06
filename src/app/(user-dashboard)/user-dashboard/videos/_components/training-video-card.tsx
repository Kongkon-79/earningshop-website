"use client";

import { ArrowUpRight, Clapperboard, Play } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { loadTrainingVideo } from "./training-video-actions";
import type { TrainingVideo } from "./training-videos";

const actionClass = "absolute inset-0 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

export default function TrainingVideoCard({ video }: { video: TrainingVideo }) {
  const dialogTitleRef = useRef<HTMLHeadingElement>(null);
  const [failedThumbnails, setFailedThumbnails] = useState<string[]>([]);
  const thumbnail = video.thumbnails.find((src) => !failedThumbnails.includes(src));
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<Awaited<ReturnType<typeof loadTrainingVideo>> | null>(null);
  const request = useRef(0);
  const activeVideo = details?.success ? details.video : null;
  const player = activeVideo?.player;

  async function readDetails() {
    const current = ++request.current;
    setDetails(null);
    try {
      const result = await loadTrainingVideo(video.id);
      if (current === request.current) setDetails(result);
    } catch {
      if (current === request.current) {
        setDetails({ success: false, message: "ভিডিও লোড করা যায়নি।", retry: true });
      }
    }
  }

  function changeOpen(next: boolean) {
    setOpen(next);
    if (next) void readDetails();
    else request.current++;
  }

  return (
    <article className="group relative h-full min-w-0 rounded-2xl border border-slate-200 bg-white transition-colors hover:border-teal-400 motion-reduce:transition-none">
      <div aria-hidden="true" className="relative grid aspect-[13/6] place-items-center overflow-hidden rounded-t-2xl bg-gradient-to-br from-emerald-100 via-teal-50 to-sky-100">
        {thumbnail ? (
          <Image
            key={thumbnail}
            src={thumbnail}
            alt=""
            fill
            sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
            unoptimized
            referrerPolicy="no-referrer"
            onError={() => setFailedThumbnails((failed) => [...failed, thumbnail])}
          />
        ) : (
          <Clapperboard className="size-16 -translate-x-7 -rotate-12 text-teal-800/25 sm:size-20" />
        )}
        <span className="absolute inset-0 bg-slate-950/10 transition-colors group-hover:bg-slate-950/25 motion-reduce:transition-none" />
        <span className="absolute grid size-11 place-items-center rounded-full bg-slate-950/80 text-white shadow-md group-hover:bg-teal-800 sm:size-12">
          <Play className="size-5" />
        </span>
      </div>

      <div className="px-4 py-4 sm:px-5">
        <h2 className="font-bold leading-snug text-slate-900 [overflow-wrap:anywhere]">{video.title}</h2>
        {video.description && (
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere]">{video.description}</p>
        )}
      </div>

      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogTrigger asChild>
          <button type="button" aria-label={video.title + " দেখুন"} className={actionClass} />
        </DialogTrigger>
        <DialogContent
          aria-describedby={undefined}
          closeLabel="ভিডিও বন্ধ করুন"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            dialogTitleRef.current?.focus();
          }}
          className="max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-3xl overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 [&>button]:grid [&>button]:size-11 [&>button]:place-items-center"
        >
          <DialogTitle ref={dialogTitleRef} tabIndex={-1} className="min-h-11 pr-12 text-base font-bold leading-snug text-slate-900 [overflow-wrap:anywhere] sm:text-lg">
            {activeVideo?.title ?? video.title}
          </DialogTitle>

          {!details && <p role="status" className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">ভিডিও লোড হচ্ছে…</p>}
          {details && !details.success && (
            <div className="space-y-2 rounded-xl bg-slate-50 p-4">
              <p role="alert" className="text-sm text-slate-800">{details.message}</p>
              {details.retry && (
                <button type="button" onClick={() => void readDetails()} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-teal-800 underline">
                  আবার চেষ্টা করুন
                </button>
              )}
            </div>
          )}

          {activeVideo && (
            <>
              {open && player?.type === "youtube" && (
                <iframe
                  title={activeVideo.title}
                  src={player.url}
                  className="aspect-video w-full rounded-xl bg-slate-950"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              )}
              {open && player?.type === "file" && (
                <video aria-label={activeVideo.title} src={player.url} className="aspect-video w-full rounded-xl bg-slate-950" controls autoPlay playsInline preload="metadata" />
              )}
              {activeVideo.description && <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere]">{activeVideo.description}</p>}
              <a
                href={activeVideo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg text-sm font-semibold text-teal-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                নতুন ট্যাবে ভিডিও খুলুন <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </>
          )}
        </DialogContent>
      </Dialog>
    </article>
  );
}
