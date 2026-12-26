"use client";

import { ChevronDown, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatProductPrice } from "@/lib/product-catalog";
import { cn } from "@/lib/utils";
import { minimumWithdrawal as fallbackMinimum, withdrawalInput, withdrawalMethodLabels, withdrawalMethods, withdrawalServiceChargeRate as fallbackRate } from "@/lib/withdrawals";
import { withdrawHref } from "../../_components/dashboard-links";

const presets = [100, 500, 1000];
const inputClass = "mt-2 min-h-11 rounded-xl border-slate-300 bg-white";
const unknownResult = "রিকোয়েস্টের ফল নিশ্চিত করা যায়নি। আমার রিকোয়েস্টে স্ট্যাটাস দেখুন।";

function parseAmount(value: string) {
  const digits = value.trim().replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
  if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?|\.\d{1,2})$/.test(digits)) return null;
  const result = withdrawalInput.shape.amount.safeParse(Number(digits.replaceAll(",", "")));
  return result.success ? result.data : null;
}

export default function WithdrawForm({ balance: incomeBalance, tokenBalance, historyPage, serviceChargeRate, tokenChargeRate, minWithdrawal, tokenMinWithdrawal }: {
  /** Income (main) balance. */
  balance: number | null;
  /** Shopping token balance; null when the user is not a package member. */
  tokenBalance?: number | null;
  historyPage: number;
  serviceChargeRate?: number;
  tokenChargeRate?: number;
  minWithdrawal?: number;
  /** Minimum for token balance (admin sets, default ৳50). */
  tokenMinWithdrawal?: number;
}) {
  const [source, setSource] = useState<"main" | "token">("main");
  const usingToken = source === "token" && tokenBalance != null;
  const balance = usingToken ? tokenBalance : incomeBalance;
  // Token withdraw uses the super-admin "token withdraw %".
  const withdrawalServiceChargeRate = usingToken ? tokenChargeRate ?? fallbackRate : serviceChargeRate ?? fallbackRate;
  const minimumWithdrawal = Math.max(fallbackMinimum, (usingToken ? tokenMinWithdrawal ?? 50 : minWithdrawal) ?? 0);
  const router = useRouter();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const requested = parseAmount(amount);
  const estimatedCharge = requested === null ? 0 : Math.round(requested * withdrawalServiceChargeRate) / 100;
  const estimatedNet = requested === null ? 0 : Math.max(0, Math.round((requested - estimatedCharge) * 100) / 100);
  const isBusy = busy || refreshing;
  const minError = `কমপক্ষে ${formatProductPrice(minimumWithdrawal)} দিন। দশমিকের পরে সর্বোচ্চ দুই ঘর ব্যবহার করুন।`;
  let balanceError: string | undefined;
  if (balance === null) balanceError = "ব্যালেন্স লোড হলে রিকোয়েস্ট পাঠানো যাবে।";
  else if (balance < minimumWithdrawal) {
    balanceError = usingToken
      ? `টোকেন উইথড্রর জন্য কমপক্ষে ${formatProductPrice(minimumWithdrawal)} টোকেন লাগবে। এখন এই টোকেন পরের অর্ডারে ব্যবহার করতে পারবেন।`
      : "উইথড্র করার জন্য পর্যাপ্ত ব্যালেন্স নেই।";
  }
  else if (requested !== null && requested > balance) balanceError = "উপলব্ধ ব্যালেন্সের মধ্যে পরিমাণ দিন।";

  const remaining = balance !== null && !balanceError
    ? Math.round((balance - (requested ?? 0)) * 100) / 100
    : null;

  function refreshHistory(goToFirstPage = false) {
    startRefresh(() => {
      if (goToFirstPage && historyPage > 1) router.replace(`${withdrawHref}#withdrawal-history`);
      router.refresh();
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current || balanceError || isBusy) return;

    const fields = new FormData(event.currentTarget);
    const input = withdrawalInput.safeParse({
      amount: requested,
      paymentMethod: fields.get("paymentMethod"),
      phoneNumber: fields.get("phoneNumber"),
      source: usingToken ? "token" : "main",
    });
    if (!input.success || input.data.amount < minimumWithdrawal) {
      setError(requested === null || requested < minimumWithdrawal ? minError : "সঠিক মোবাইল অ্যাকাউন্ট নম্বর দিন।");
      return;
    }

    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/wallet/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input.data),
      });
      const result: { success?: boolean; message?: string } | null = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        setError(result?.message || unknownResult);
        if (response.status === 409 || response.status >= 500 || response.ok) refreshHistory();
        return;
      }

      setAmount("");
      toast.success("উইথড্র রিকোয়েস্ট জমা হয়েছে। অ্যাডমিন যাচাইয়ের পর স্ট্যাটাস আপডেট হবে।");
      refreshHistory(true);
    } catch {
      setError(unknownResult);
      refreshHistory();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="withdraw-form-title" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-6">
      <h2 id="withdraw-form-title" className="text-lg font-bold text-slate-900">উইথড্র রিকোয়েস্ট</h2>
      <p id="withdraw-minimum" className="mt-1 text-sm text-slate-600">সর্বনিম্ন {formatProductPrice(minimumWithdrawal)}</p>

      <form onSubmit={submit} aria-busy={isBusy} className="mt-4 space-y-4 sm:mt-5" onChange={() => setError("")}>
        <fieldset disabled={isBusy} className="min-w-0 space-y-4">
          {tokenBalance != null && (
            <div role="radiogroup" aria-label="কোন ব্যালেন্স থেকে" className="grid grid-cols-2 gap-2">
              {([["main", "ইনকাম ব্যালেন্স", incomeBalance], ["token", "টোকেন ব্যালেন্স", tokenBalance]] as const).map(([value, label, amount]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={source === value}
                  onClick={() => { setSource(value); setError(""); }}
                  className={cn("rounded-xl border p-2.5 text-left text-sm", source === value ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-900" : "border-slate-200 bg-white text-slate-700")}
                >
                  {label}
                  <span className="block tabular-nums">{amount == null ? "—" : formatProductPrice(amount)}</span>
                </button>
              ))}
            </div>
          )}
          {usingToken && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs leading-relaxed text-emerald-900">
              টোকেন চাইলে উইথড্র করতে পারেন ({withdrawalServiceChargeRate}% চার্জ), অথবা অর্ডারের সময় চেকআউটে ব্যবহার করতে পারেন ({serviceChargeRate ?? fallbackRate}% সার্ভিস চার্জ)।
            </p>
          )}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900">
              পরিমাণ (৳) <span aria-hidden="true" className="text-red-700">*</span>
              <Input
                name="amount"
                inputMode="decimal"
                dir="ltr"
                placeholder="100"
                value={amount}
                onChange={(event) => setAmount(event.currentTarget.value)}
                aria-describedby="withdraw-minimum"
                required
                className={inputClass}
              />
            </label>
            <div className="flex flex-wrap gap-2" aria-label="দ্রুত পরিমাণ বেছে নিন">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={requested === preset}
                  onClick={() => {
                    setAmount(String(preset));
                    setError("");
                  }}
                  className={cn(
                    "min-h-8 rounded-full px-3 text-xs font-semibold tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60",
                    requested === preset ? "bg-teal-100 text-teal-900" : "bg-slate-100 text-slate-700 hover:bg-teal-50",
                  )}
                >
                  {formatProductPrice(preset)}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-sm font-semibold text-slate-900">
            মাধ্যম <span aria-hidden="true" className="text-red-700">*</span>
            <span className="relative mt-2 block">
              <select name="paymentMethod" defaultValue="bkash" required className="min-h-11 w-full appearance-none rounded-xl border border-slate-300 bg-white px-3 pr-9 text-base font-normal shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-60 sm:text-sm">
                {withdrawalMethods.options.map((method) => <option key={method} value={method}>{withdrawalMethodLabels[method]}</option>)}
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            </span>
          </label>

          <label className="block text-sm font-semibold text-slate-900">
            অ্যাকাউন্ট / মোবাইল নম্বর <span aria-hidden="true" className="text-red-700">*</span>
            <Input name="phoneNumber" type="tel" dir="ltr" placeholder="01XXXXXXXXX" autoComplete="tel" required className={inputClass} />
          </label>
        </fieldset>

        <dl className="space-y-2 rounded-xl bg-slate-50 p-3 text-sm sm:p-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-slate-600">
            <dt>রিকোয়েস্টের পরিমাণ</dt>
            <dd className="font-semibold tabular-nums">{formatProductPrice(requested ?? 0)}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-slate-600">
            <dt>{usingToken ? "টোকেন উইথড্র চার্জ" : "সার্ভিস চার্জ"} ({withdrawalServiceChargeRate}%)</dt>
            <dd className="font-semibold tabular-nums">{formatProductPrice(estimatedCharge)}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-semibold text-emerald-800">
            <dt>Pay Amount (হাতে পাবেন)</dt>
            <dd className="tabular-nums">{formatProductPrice(estimatedNet)}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-bold text-slate-900">
            <dt>রিকোয়েস্টের পর অবশিষ্ট ব্যালেন্স</dt>
            <dd className="tabular-nums">{remaining === null ? "—" : formatProductPrice(remaining)}</dd>
          </div>
        </dl>

        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-800">{error}</p>}
        <Button
          type="submit"
          disabled={Boolean(balanceError) || isBusy}
          aria-describedby={balanceError ? "withdraw-balance-message" : undefined}
          className="min-h-11 w-full rounded-xl bg-emerald-700 px-4 font-bold text-white hover:bg-emerald-800"
        >
          {isBusy && <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
          {busy ? "রিকোয়েস্ট জমা হচ্ছে…" : refreshing ? "ব্যালেন্স আপডেট হচ্ছে…" : "রিকোয়েস্ট পাঠান"}
        </Button>
        {balanceError && <p id="withdraw-balance-message" role="status" className="text-center text-xs leading-relaxed text-slate-600">{balanceError}</p>}
      </form>
    </section>
  );
}
