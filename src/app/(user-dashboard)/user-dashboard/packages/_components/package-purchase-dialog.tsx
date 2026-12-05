"use client";

import { LoaderCircle } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { mobilePaymentMethods, paymentMethodLabels } from "@/lib/checkout";
import { formatProductPrice } from "@/lib/product-catalog";
import { cn } from "@/lib/utils";

const purchaseButton = "min-h-11 rounded-xl bg-emerald-800 px-4 font-semibold text-white hover:bg-emerald-900";
const fieldClass = "mt-1.5 min-h-11 rounded-xl border-slate-300 bg-white";
const unknownResult = "রিকোয়েস্টের ফল নিশ্চিত করা যায়নি। আমার পারচেজে স্ট্যাটাস দেখুন।";

export default function PackagePurchaseDialog({ packageId, name, price }: { packageId: string; name: string; price: number }) {
  const router = useRouter();
  const submitting = useRef(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function changeOpen(next: boolean) {
    if (submitting.current) return;
    setOpen(next);
    setError("");
  }

  async function submitPurchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/packages/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId,
          paymentMethod: fields.get("paymentMethod"),
          senderPhone: fields.get("senderPhone"),
          transactionId: fields.get("transactionId"),
        }),
      });
      const result: { success?: boolean; message?: string } | null = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        setError(result?.message || unknownResult);
        if (response.status === 409 || response.status >= 500 || response.ok) router.refresh();
        return;
      }

      form.reset();
      setOpen(false);
      toast.success("প্যাকেজের রিকোয়েস্ট জমা হয়েছে। অ্যাডমিন যাচাইয়ের পর স্ট্যাটাস আপডেট হবে।");
      router.refresh();
    } catch {
      setError(unknownResult);
      router.refresh();
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button type="button" className={cn(purchaseButton, "mt-5 w-full")}>এই প্যাকেজ কিনুন</Button>
      </DialogTrigger>
      <DialogContent
        lang="bn"
        closeLabel="প্যাকেজ ফর্ম বন্ধ করুন"
        className={cn(
          "max-h-[calc(100dvh_-_1.5rem)] w-[calc(100%_-_1.5rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl border-slate-200 bg-white p-4 sm:p-6 [&>button]:grid [&>button]:size-10 [&>button]:place-items-center",
          busy && "[&>button]:hidden",
        )}
      >
        <div className="space-y-2 pr-10">
          <DialogTitle className="text-xl font-bold leading-snug text-slate-900">প্যাকেজ কিনুন</DialogTitle>
          <DialogDescription className="leading-relaxed text-slate-600">
            পেমেন্টের তথ্য জমা দিন। অ্যাডমিন যাচাইয়ের পর প্যাকেজ সক্রিয় হবে।
          </DialogDescription>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl bg-teal-50 p-3">
          <span className="min-w-0 font-semibold text-teal-950 [overflow-wrap:anywhere]">{name}</span>
          <strong className="text-lg tabular-nums text-teal-900">{formatProductPrice(price)}</strong>
        </div>

        <form onSubmit={submitPurchase} aria-busy={busy} className="space-y-4">
          <fieldset disabled={busy} className="min-w-0 space-y-4" onChange={() => setError("")}>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-semibold text-slate-900">
                পেমেন্ট পদ্ধতি <span aria-hidden="true" className="text-red-700">*</span>
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {mobilePaymentMethods.options.map((method) => (
                  <label key={method} className="block min-w-0 cursor-pointer">
                    <input type="radio" name="paymentMethod" value={method} required className="peer sr-only" />
                    <span className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 px-1 py-2 text-center text-sm font-semibold text-slate-800 peer-checked:border-teal-700 peer-checked:bg-teal-50 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700 peer-disabled:opacity-60">
                      <Image src={`/assets/images/payment-methods/${method}.png`} alt="" width={26} height={26} className="size-6 object-contain" />
                      {paymentMethodLabels[method]}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <label className="min-w-0 text-sm font-semibold text-slate-900">
                প্রেরকের নম্বর <span aria-hidden="true" className="text-red-700">*</span>
                <Input name="senderPhone" type="tel" autoComplete="tel" dir="ltr" placeholder="01XXXXXXXXX" required className={fieldClass} />
              </label>
              <label className="min-w-0 text-sm font-semibold text-slate-900">
                ট্রানজ্যাকশন আইডি <span aria-hidden="true" className="text-red-700">*</span>
                <Input name="transactionId" dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="পেমেন্টের TrxID" required className={fieldClass} />
              </label>
            </div>
          </fieldset>

          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-800">{error}</p>}

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
            <DialogClose asChild>
              <Button type="button" variant="outline" className="min-h-11 rounded-xl" disabled={busy}>বাতিল</Button>
            </DialogClose>
            <Button type="submit" className={purchaseButton} disabled={busy}>
              {busy && <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
              {busy ? "জমা হচ্ছে…" : "পেমেন্ট তথ্য জমা দিন"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
