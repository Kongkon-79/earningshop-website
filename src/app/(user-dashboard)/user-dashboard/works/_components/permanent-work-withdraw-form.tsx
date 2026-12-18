"use client";

import { LoaderCircle, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { taskProofFormatMessage, taskProofMaxBytes, taskProofSizeMessage, taskProofTypes } from "@/lib/task-proof";
import type { Work } from "./work-data";

const fieldClass =
  "mt-1.5 block min-h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700";

/** Customer "উইথড্র সাবমিট" box for permanent work: screenshot upload only. */
export default function PermanentWorkWithdrawForm({ works }: { works: Work[] }) {
  const router = useRouter();
  const helpId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const [selectedId, setSelectedId] = useState(works[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!works.length) return null;

  const selectedWork = works.find((item) => item.id === selectedId) ?? works[0];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !selectedWork) return;

    const body = new FormData(event.currentTarget);
    body.set("kind", "work");

    const image = body.get("image");
    if (!(image instanceof File) || !image.size || !taskProofTypes.includes(image.type)) {
      setError(taskProofFormatMessage);
      return;
    }
    if (image.size > taskProofMaxBytes) {
      setError(taskProofSizeMessage);
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/tasks/${encodeURIComponent(selectedWork.id)}/submissions`, {
        method: "POST",
        body,
      });
      const result: { success?: boolean; message?: string } | null = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        setError(result?.message || "স্ক্রিনশট সাবমিট করা যায়নি। আবার চেষ্টা করুন।");
        return;
      }

      formRef.current?.reset();
      toast.success("উইথড্র স্ক্রিনশট সাবমিট হয়েছে। সুপার অ্যাডমিন যাচাই করে আপনার অন্যান্য ব্যালেন্সে টাকা যোগ করবেন।");
      router.refresh();
    } catch {
      setError("স্ক্রিনশট সাবমিট করা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="permanent-work-withdraw-title" className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5">
      <h2 id="permanent-work-withdraw-title" className="text-base font-bold text-slate-900 sm:text-lg">
        উইথড্র সাবমিট
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        স্থায়ী কাজ থেকে টাকা উইথড্র করার পর শুধু স্ক্রিনশট সাবমিট করুন। সুপার অ্যাডমিন স্ক্রিনশট মিলিয়ে আপনার অন্যান্য ব্যালেন্সে টাকা যোগ করে দেবেন।
      </p>

      <form ref={formRef} onSubmit={submit} aria-busy={busy} className="mt-4 grid gap-3 sm:grid-cols-2">
        {works.length > 1 && (
          <label className="block text-sm font-semibold text-slate-900 sm:col-span-2">
            কোন কাজ থেকে উইথড্র করেছেন
            <select
              value={selectedWork?.id ?? ""}
              onChange={(event) => { setSelectedId(event.currentTarget.value); setError(""); }}
              disabled={busy}
              className={fieldClass}
            >
              {works.map((work) => (
                <option key={work.id} value={work.id}>
                  {work.title}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block text-sm font-semibold text-slate-900 sm:col-span-2">
          উইথড্র স্ক্রিনশট <span className="text-red-700">*</span>
          <input
            type="file"
            name="image"
            accept={taskProofTypes.join(",")}
            required
            disabled={busy}
            aria-describedby={helpId}
            onChange={() => setError("")}
            className="mt-1.5 block w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-2 text-sm text-slate-700 file:mr-2 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-emerald-900"
          />
        </label>

        <div className="sm:col-span-2 space-y-2">
          <p id={helpId} className="text-xs text-slate-600">JPG, PNG বা WebP · সর্বোচ্চ ৪ এমবি · শুধু স্ক্রিনশট দিলেই হবে</p>
          {selectedWork?.walletNumber && (
            <p className="text-xs text-teal-900">
              নির্বাচিত কাজের উইথড্র ওয়ালেট নাম্বার: <bdi dir="ltr" className="select-all font-bold">{selectedWork.walletNumber}</bdi>
            </p>
          )}
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-65 sm:w-auto"
          >
            {busy ? <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
            {busy ? "সাবমিট হচ্ছে…" : "উইথড্র সাবমিট করুন"}
          </button>
        </div>
      </form>
    </section>
  );
}
