"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const inputClass = "mt-2 min-h-11 rounded-xl border-slate-300 bg-white";

/** Client spec: like "withdraw submit" – product code + screenshot. */
export default function ResellForm() {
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
      const response = await fetch("/api/reselling", { method: "POST", body: new FormData(event.currentTarget) });
      const result: { success?: boolean; message?: string } | null = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        setError(result?.message ?? "জমা দেওয়া যায়নি।");
        return;
      }
      formRef.current?.reset();
      toast.success("রিসেলিং জমা হয়েছে। সেল নিশ্চিত হলে অ্যাকাউন্টে টাকা যোগ হবে।");
      router.refresh();
    } catch {
      setError("জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="resell-form-title" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:p-6">
      <h2 id="resell-form-title" className="text-lg font-bold text-slate-900">রিসেলিং সাবমিট</h2>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        আপনি নিজ দায়িত্বে প্রোডাক্ট বিক্রি করুন, আমরা পার্সেল বুকিং করব। সেল নিশ্চিত হলে লাভের একটি অংশ আপনার রিসেলিং ইনকামে যোগ হবে।
      </p>
      <form ref={formRef} onSubmit={submit} className="mt-4 space-y-4" onChange={() => setError("")}>
        <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-900">
            প্রোডাক্ট কোড <span className="text-red-700">*</span>
            <Input name="productCode" required maxLength={60} placeholder="BP-101" className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900">
            পরিমাণ
            <Input name="quantity" type="number" min={1} max={1000} defaultValue={1} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900">
            কাস্টমারের নাম
            <Input name="customerName" maxLength={100} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900">
            কাস্টমারের মোবাইল
            <Input name="customerPhone" type="tel" dir="ltr" maxLength={20} placeholder="01XXXXXXXXX" className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900 sm:col-span-2">
            ডেলিভারি ঠিকানা
            <Input name="customerAddress" maxLength={300} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900 sm:col-span-2">
            নোট
            <Input name="note" maxLength={500} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold text-slate-900 sm:col-span-2">
            স্ক্রিনশট <span className="text-red-700">*</span>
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
