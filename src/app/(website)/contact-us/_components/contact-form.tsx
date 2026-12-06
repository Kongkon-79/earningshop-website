"use client";

import { Send } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { submitContact } from "./contact-action";

const field = "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700";

export default function ContactForm() {
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof submitContact>>>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    submitting.current = true;
    setBusy(true);
    setResult(undefined);
    try {
      const response = await submitContact(fields);
      setResult(response);
      if (response.success) form.reset();
    } catch {
      setResult({ success: false, message: "বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।" });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} aria-busy={busy} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <label className="min-w-0 space-y-1.5 text-sm font-medium">
          <span>পূর্ণ নাম <span aria-hidden="true" className="text-rose-700">*</span></span>
          <Input name="fullName" autoComplete="name" maxLength={120} required className={field} />
        </label>
        <label className="min-w-0 space-y-1.5 text-sm font-medium">
          <span>ইমেইল <span aria-hidden="true" className="text-rose-700">*</span></span>
          <Input name="email" type="email" autoComplete="email" maxLength={254} required className={field} />
        </label>
        <label className="min-w-0 space-y-1.5 text-sm font-medium sm:col-span-2">
          <span>ফোন নম্বর <span className="font-normal text-slate-600">(ঐচ্ছিক)</span></span>
          <Input name="phoneNumber" type="tel" autoComplete="tel" maxLength={40} className={field} />
        </label>
        <label className="min-w-0 space-y-1.5 text-sm font-medium sm:col-span-2">
          <span>বার্তা <span aria-hidden="true" className="text-rose-700">*</span></span>
          <textarea name="message" rows={5} maxLength={2000} required className={cn(field, "resize-y py-2.5")} />
        </label>
      </fieldset>
      {result && <p role={result.success ? "status" : "alert"} className={cn(
        "rounded-xl px-3 py-2 text-sm", result.success ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-800",
      )}>{result.message}</p>}
      <Button type="submit" disabled={busy} className="min-h-11 w-full rounded-xl bg-teal-800 px-4 font-semibold text-white hover:bg-teal-900 sm:w-auto">
        <Send aria-hidden="true" /> {busy ? "পাঠানো হচ্ছে…" : "বার্তা পাঠান"}
      </Button>
    </form>
  );
}
