"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const inputClass = "mt-2 min-h-11 rounded-xl border-slate-300 bg-white";

/** Client: other-work income – member submits the withdrawal screenshot. */
export default function OtherWorkForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/other-work", { method: "POST", body: new FormData(event.currentTarget) });
      const result: { success?: boolean; message?: string } | null = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        setError(result?.message ?? "জমা দেওয়া যায়নি।");
        return;
      }
      formRef.current?.reset();
      toast.success("জমা হয়েছে। অ্যাডমিন যাচাই করে টাকা আপনার ব্যালেন্সে যোগ করবেন।");
      router.refresh();
    } catch {
      setError("জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="other-work-form-title" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:p-6">
      <h2 id="other-work-form-title" className="text-lg font-bold text-slate-900">অন্যান্য কাজের ইনকাম জমা</h2>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        অন্য কাজ থেকে টাকা তোলার পর তার স্ক্রিনশট দিন। অ্যাডমিন যাচাই করে টাকা আপনার ব্যালেন্সে যোগ করবেন, তখন &ldquo;কাজ ও অন্যান্য ইনকাম&rdquo;-এ দেখাবে।
      </p>
      <form ref={formRef} onSubmit={submit} className="mt-4 space-y-4" onChange={() => setError("")}>
        <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-900">
            কাজের নাম <span className="text-red-700">*</span>
            <Input name="workName" required maxLength={120} placeholder="যেমন: ফেসবুক পেজ কাজ" className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900">
            কত টাকা তুলেছেন (৳)
            <Input name="claimedAmount" type="number" min={0} step="0.01" inputMode="decimal" className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900 sm:col-span-2">
            নোট
            <Input name="note" maxLength={500} placeholder="কোন মাধ্যমে, কবে তুলেছেন ইত্যাদি" className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900 sm:col-span-2">
            টাকা তোলার স্ক্রিনশট <span className="text-red-700">*</span>
            <input name="screenshot" type="file" required accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-sm" />
          </label>
        </fieldset>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <Button type="submit" disabled={busy} className="min-h-11 w-full rounded-xl bg-emerald-700 font-bold text-white hover:bg-emerald-800">
          {busy && <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
          {busy ? "জমা হচ্ছে…" : "সাবমিট করুন"}
        </Button>
      </form>
    </section>
  );
}
