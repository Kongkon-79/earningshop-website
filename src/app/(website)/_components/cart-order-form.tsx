"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Coins, Copy, MapPin, Truck, Wallet } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  checkoutEmail, checkoutOptions, checkoutReceipt, deliveryZones, isCheckoutPhone, isMobilePaymentMethod,
  isPaymentSender, normalizeCheckoutPhone, paymentMethodLabels, type CheckoutInput, type CheckoutReceipt,
} from "@/lib/checkout";
import { formatProductPrice } from "@/lib/product-catalog";
import { getTokenCheckoutAttempt } from "@/lib/token-checkout-attempt";

type DeliveryFields = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  note: string;
  deliveryZone: CheckoutInput["deliveryZone"] | "";
  senderPhone: string;
  transactionId: string;
};

type CartOrderFormProps = {
  summary: ReactNode;
  items: Array<{ id: string; quantity: number; tokenPrice: number | null; rewardTokens: number }>;
  total: number;
  requireAccount: boolean;
  onBack: () => void;
  backLabel?: string;
  onBusyChange: (busy: boolean) => void;
  onCompleted: (receipt: CheckoutReceipt, account: boolean) => void;
};

const paymentLogos = {
  bkash: "/assets/images/payment-methods/bkash.png",
  nagad: "/assets/images/payment-methods/nagad.png",
  rocket: "/assets/images/payment-methods/rocket.png",
} as const;
const inputClass = "min-h-11 rounded-xl border-slate-300 bg-white px-3 text-base focus-visible:ring-teal-700";
const sectionTitle = "mb-3 flex items-center gap-2 font-semibold text-slate-900";
const backClass = "min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-semibold hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60";
const submitClass = "min-h-11 rounded-xl bg-teal-900 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60";
const unavailable = "চেকআউটের তথ্য পাওয়া যায়নি। আবার চেষ্টা করুন।";
const uncertain = "অর্ডারের ফল নিশ্চিত করা যায়নি। আবার জমা দেওয়ার আগে অর্ডারের অবস্থা যাচাই করুন।";

function OrderField({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactElement<{ required?: boolean }> }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
        {label}
        {children.props.required && <span aria-hidden="true" className="ms-1 text-red-700">*</span>}
      </label>
      {children}
      {error && <p id={id + "-error"} role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

function MobilePaymentInstructions({ label, destination, amount, children }: {
  label: string;
  destination: string;
  amount: number;
  children: ReactNode;
}) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(destination);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50/80 p-3 sm:p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h4 className="font-bold text-teal-950">{label} পেমেন্ট</h4>
        <p className="text-sm text-teal-900">মোট পরিশোধ <strong className="whitespace-nowrap text-base">{formatProductPrice(amount)}</strong></p>
      </div>

      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-100 bg-white px-3 py-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-600">টাকা গ্রহণের নম্বর</p>
          <bdi dir="ltr" className="select-all break-all text-base font-bold tracking-wide text-teal-950">{destination}</bdi>
        </div>
        <button
          type="button"
          aria-label={label + " নম্বর কপি করুন"}
          onClick={() => void copyNumber()}
          className={backClass + " inline-flex items-center gap-1.5 text-teal-900"}
        >
          {copyStatus === "copied" ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
          {copyStatus === "copied" ? "কপি হয়েছে" : "কপি করুন"}
        </button>
      </div>
      <p role="status" className={copyStatus === "error" ? "text-sm text-amber-950" : "sr-only"}>
        {copyStatus === "copied" ? "টাকা গ্রহণের নম্বর কপি হয়েছে।" : copyStatus === "error" ? "নম্বরটি নির্বাচন করে কপি করুন।" : ""}
      </p>
      <p className="text-sm leading-relaxed text-slate-700">দেখানো নম্বরে মোট টাকা পরিশোধ করে প্রেরকের নম্বর ও ট্রানজ্যাকশন আইডি দিন। অ্যাডমিন যাচাইয়ের পর অর্ডার নিশ্চিত হবে।</p>
      {children}
    </div>
  );
}

function responseMessage(data: unknown, fallback: string) {
  return data && typeof data === "object" && "message" in data && typeof data.message === "string" ? data.message : fallback;
}

async function loadOptions(account: boolean, signal: AbortSignal) {
  const response = await fetch(account ? "/api/orders?account=1" : "/api/orders", { cache: "no-store", signal });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error(responseMessage(data, unavailable));
  const result = checkoutOptions.safeParse(data);
  if (!result.success) throw new Error(unavailable);
  return result.data;
}

export default function CartOrderForm(props: CartOrderFormProps) {
  const { data: session, status } = useSession();
  const user = session?.user;
  if (status === "authenticated" && user?.role === "user") {
    return <CheckoutForm key={user.id} {...props} account={user} />;
  }
  if (status === "unauthenticated" && !props.requireAccount) return <CheckoutForm {...props} />;

  return (
    <div className="min-h-0 space-y-3 overflow-y-auto p-4 sm:p-6">
      {props.summary}
      {status === "loading" ? (
        <p role="status" className="text-sm text-slate-700">অ্যাকাউন্টের তথ্য লোড হচ্ছে…</p>
      ) : (
        <>
          <p className="text-sm text-slate-700">অর্ডার করতে ইউজার অ্যাকাউন্টে লগইন করুন।</p>
          <Link href="/login?callbackUrl=%2Fuser-dashboard%2Fproducts" className={submitClass + " inline-flex items-center"}>লগইন করুন</Link>
        </>
      )}
      <button type="button" className={backClass} onClick={props.onBack}>{props.backLabel ?? "কার্টে ফিরুন"}</button>
    </div>
  );
}

type CheckoutAccount = { id: string; email: string; fullName: string; phoneNumber?: string };

function CheckoutForm({ summary, items, total, account, onBack, backLabel = "কার্টে ফিরুন", onBusyChange, onCompleted }: CartOrderFormProps & { account?: CheckoutAccount }) {
  const id = useId();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<CheckoutInput["paymentMethod"]>("cod");
  const [orderError, setOrderError] = useState("");
  const [uncertainCashOrder, setUncertainCashOrder] = useState(false);
  const [retryTokenOrder, setRetryTokenOrder] = useState(false);
  const [walletInput, setWalletInput] = useState("");
  const submitting = useRef(false);
  const queryKey = ["checkout-options", account?.id ?? "guest"];
  const { data: options, error: optionsError, isFetching, refetch } = useQuery({
    queryKey,
    queryFn: ({ signal }) => loadOptions(Boolean(account), signal),
    retry: false,
  });
  const { register, handleSubmit, resetField, watch, formState: { errors, isSubmitting } } = useForm<DeliveryFields>({
    defaultValues: { fullName: account?.fullName ?? "", email: account?.email ?? "", phone: account?.phoneNumber ?? "", address: "", note: "", deliveryZone: "", senderPhone: "", transactionId: "" },
  });

  const zone = watch("deliveryZone");
  const usesTokens = paymentMethod === "token";
  const mobile = isMobilePaymentMethod(paymentMethod);
  const charges = options?.deliveryCharges;
  const deliveryCharge = zone ? charges?.[zone] : undefined;
  const grossPayable = deliveryCharge === undefined ? undefined : Math.round((total + deliveryCharge) * 100) / 100;
  // Wallet / token money applied to this order (only visible & usable for permanent members).
  const isMember = Boolean(options?.isMember);
  const walletBalance = isMember ? (options?.walletBalance ?? options?.tokenBalance ?? null) : null;
  const walletRate = options?.serviceChargeRate ?? 7;
  const requiredToken =
    grossPayable !== undefined && walletRate < 100
      ? Math.round(((grossPayable * 100) / (100 - walletRate)) * 100) / 100
      : null;
  const tokenAvailable = isMember && walletBalance != null && requiredToken != null && walletBalance >= requiredToken;
  const walletCanUse = Boolean(account && isMember && !usesTokens && walletBalance && walletBalance > 0 && walletRate < 100);
  const walletRequested = walletCanUse && /^\d+(\.\d{1,2})?$/.test(walletInput.trim()) ? Number(walletInput) : 0;
  const walletError = walletRequested > (walletBalance ?? 0) ? "শপিং টোকেন ব্যালেন্সের চেয়ে বেশি দেওয়া যাবে না।" : "";
  const walletUsed = walletError ? 0 : walletRequested;
  const walletCreditRaw = Math.round(walletUsed * (100 - walletRate)) / 100;
  const walletCredit = grossPayable === undefined ? walletCreditRaw : Math.min(walletCreditRaw, grossPayable);
  const payable = grossPayable === undefined ? undefined : Math.round((grossPayable - walletCredit) * 100) / 100;
  const fixedItemReward = Math.round(items.reduce((sum, item) => sum + (item.rewardTokens > 0 ? item.rewardTokens * item.quantity : 0), 0) * 100) / 100;
  const hasAnyItemWithoutFixedReward = items.some((item) => !(item.rewardTokens > 0));
  const selectedPayment = options?.paymentMethods.find(({ method }) => method === paymentMethod);
  const destination = selectedPayment?.number;
  const cashUnavailable = !charges
    ? "ডেলিভারি চার্জ এখন পাওয়া যাচ্ছে না। চার্জ পাওয়া গেলে অর্ডার জমা দিতে পারবেন।"
    : options && !options.paymentMethods.length ? "পেমেন্ট পদ্ধতি এখন পাওয়া যাচ্ছে না।" : null;
  const paymentChoices: CheckoutInput["paymentMethod"][] = options?.paymentMethods.map(({ method }) => method) ?? [];
  if (account && isMember) paymentChoices.push("token");

  const canSubmit = usesTokens
    ? Boolean(account && isMember && charges && zone && walletRate < 100 && (tokenAvailable || retryTokenOrder))
    : Boolean(selectedPayment && charges && !uncertainCashOrder);

  function changePayment(method: CheckoutInput["paymentMethod"]) {
    resetField("senderPhone");
    resetField("transactionId");
    setPaymentMethod(method);
    setOrderError("");
  }

  async function submit(fields: DeliveryFields) {
    if (walletError) return;
    if (submitting.current || !canSubmit || !items.length || optionsError || !fields.deliveryZone) return;
    submitting.current = true;
    onBusyChange(true);
    setOrderError("");

    let requestStarted = false;
    function markUncertain() {
      if (usesTokens) setRetryTokenOrder(true);
      else setUncertainCashOrder(true);
    }
    try {
      const order: CheckoutInput = {
        items: items.map(({ id: productId, quantity }) => ({ productId, quantity })),
        customerName: fields.fullName.trim(),
        email: fields.email.trim(),
        phoneNumber: normalizeCheckoutPhone(fields.phone),
        deliveryAddress: fields.address.trim(),
        ...(fields.note.trim() ? { note: fields.note.trim().slice(0, 500) } : {}),
        deliveryZone: fields.deliveryZone,
        paymentMethod,
        ...(walletUsed > 0 && !usesTokens ? { walletAmount: walletUsed } : {}),
        ...(mobile ? {
          senderPhone: normalizeCheckoutPhone(fields.senderPhone),
          transactionId: fields.transactionId.trim(),
        } : {}),
      };
      const attempt = usesTokens && account ? await getTokenCheckoutAttempt(account.id, order) : null;
      if (attempt && !attempt.isRetry && !tokenAvailable) {
        attempt.finish();
        setOrderError("অর্ডারের জন্য পর্যাপ্ত টোকেন ব্যালেন্স নেই।");
        return;
      }
      requestStarted = true;
      const response = await fetch(account ? "/api/orders" : "/api/orders/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attempt ? { ...order, checkoutId: attempt.id } : order),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status >= 500 && response.status !== 503) markUncertain();
        setOrderError(responseMessage(data, uncertain));
        if (usesTokens && response.status === 409) void refetch();
        return;
      }
      const receipt = checkoutReceipt.safeParse(data);
      if (!receipt.success) {
        markUncertain();
        setOrderError(uncertain);
        return;
      }
      attempt?.finish();
      if (account) void queryClient.invalidateQueries({ queryKey });
      onCompleted(receipt.data, Boolean(account));
      if (receipt.data.paymentMethod === "token") router.refresh();
    } catch {
      if (requestStarted) markUncertain();
      setOrderError(requestStarted ? uncertain : "টোকেন চেকআউট শুরু করা যায়নি। নিরাপদ সংযোগে আবার চেষ্টা করুন।");
    } finally {
      submitting.current = false;
      onBusyChange(false);
    }
  }

  const nameId = id + "-name";
  const emailId = id + "-email";
  const phoneId = id + "-phone";
  const addressId = id + "-address";
  const noteId = id + "-note";
  const zoneId = id + "-zone";
  const senderId = id + "-sender";
  const transactionId = id + "-transaction";
  const paymentLabel = usesTokens
    ? requiredToken !== null
      ? formatProductPrice(requiredToken)
      : ""
    : payable === undefined
      ? ""
      : formatProductPrice(payable);

  return (
    <form className="flex min-h-0 flex-col" aria-busy={isSubmitting} noValidate onSubmit={handleSubmit(submit)}>
      <div className="min-h-0 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
        {summary}
        {!account && (
          <p className="text-sm text-slate-700">অতিথি হিসেবে অর্ডার করছেন। সদস্য হলে <Link href="/login?callbackUrl=%2Fproducts" className="font-semibold text-teal-800 underline">লগইন করুন</Link>।</p>
        )}
        {optionsError ? (
          <div role="alert" className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            <p>{optionsError instanceof Error ? optionsError.message : unavailable}</p>
            <button type="button" className={backClass + " bg-white"} disabled={isFetching} onClick={() => void refetch()}>আবার চেষ্টা করুন</button>
          </div>
        ) : !options ? (
          <p role="status" className="text-sm text-slate-700">ডেলিভারি চার্জ ও পেমেন্ট পদ্ধতি লোড হচ্ছে…</p>
        ) : (
          <fieldset disabled={isSubmitting || uncertainCashOrder} className="min-w-0 space-y-5">
            {!usesTokens && cashUnavailable && (
              <div role="status" className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                <p>{cashUnavailable}</p>
                <button type="button" className={backClass + " bg-white"} disabled={isFetching} onClick={() => void refetch()}>{isFetching ? "লোড হচ্ছে…" : "আবার চেষ্টা করুন"}</button>
              </div>
            )}
            <section aria-labelledby={id + "-delivery"}>
              <h3 id={id + "-delivery"} className={sectionTitle}>
                <MapPin aria-hidden="true" className="size-4 text-teal-800" />
                ডেলিভারি তথ্য
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <OrderField id={nameId} label="পূর্ণ নাম" error={errors.fullName?.message}>
                  <Input id={nameId} className={inputClass} autoComplete="name" placeholder="আপনার নাম" required
                    aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? nameId + "-error" : undefined}
                    {...register("fullName", { validate: (value) => Boolean(value.trim()) || "আপনার পূর্ণ নাম লিখুন।" })}
                  />
                </OrderField>
                <OrderField id={phoneId} label="মোবাইল নম্বর" error={errors.phone?.message}>
                  <Input id={phoneId} className={inputClass} type="tel" autoComplete="tel" placeholder="০১XXXXXXXXX" required
                    aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? phoneId + "-error" : undefined}
                    {...register("phone", { validate: (value) => isCheckoutPhone(value) || "সঠিক মোবাইল নম্বর লিখুন।" })}
                  />
                </OrderField>
                <div className="sm:col-span-2">
                  <OrderField id={emailId} label="ইমেইল" error={errors.email?.message}>
                    <Input id={emailId} className={inputClass} type="email" autoComplete="email" placeholder="you@example.com" readOnly={Boolean(account)} required
                      aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? emailId + "-error" : undefined}
                      {...register("email", { validate: (value) => checkoutEmail.safeParse(value.trim()).success || "সঠিক ইমেইল ঠিকানা লিখুন।" })}
                    />
                  </OrderField>
                </div>
                <div className="sm:col-span-2">
                  <OrderField id={addressId} label="সম্পূর্ণ ঠিকানা" error={errors.address?.message}>
                    <Textarea id={addressId} className={inputClass} autoComplete="street-address" placeholder="বাসা, রোড, এলাকা, থানা ও জেলা" rows={2} required
                      aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? addressId + "-error" : undefined}
                      {...register("address", { validate: (value) => Boolean(value.trim()) || "ডেলিভারির সম্পূর্ণ ঠিকানা লিখুন।" })}
                    />
                  </OrderField>
                </div>
                <div className="sm:col-span-2">
                  <OrderField id={noteId} label="নোট (ঐচ্ছিক)" error={errors.note?.message}>
                    <Textarea id={noteId} className={inputClass} placeholder="যেমন: সাইজ, রঙ বা অন্য কোনো তথ্য" rows={2} maxLength={500}
                      aria-invalid={Boolean(errors.note)} aria-describedby={errors.note ? noteId + "-error" : undefined}
                      {...register("note", { validate: (value) => value.trim().length <= 500 || "নোট ৫০০ অক্ষরের মধ্যে রাখুন।" })}
                    />
                  </OrderField>
                </div>
                {charges && (
                  <div className="sm:col-span-2">
                    <OrderField id={zoneId} label="ডেলিভারি এলাকা" error={errors.deliveryZone?.message}>
                      <select id={zoneId} className={inputClass + " w-full rounded-xl border border-slate-300"} required
                        aria-invalid={Boolean(errors.deliveryZone)} aria-describedby={errors.deliveryZone ? zoneId + "-error" : undefined}
                        {...register("deliveryZone", { validate: (value) => Boolean(value) || "ডেলিভারি এলাকা বেছে নিন।" })}
                      >
                        <option value="">এলাকা বেছে নিন</option>
                        {Object.entries(deliveryZones).map(([key, label]) => (
                          <option key={key} value={key}>{label} · {formatProductPrice(charges[key as keyof typeof deliveryZones])}</option>
                        ))}
                      </select>
                    </OrderField>
                  </div>
                )}
              </div>
            </section>

            <fieldset className="min-w-0 space-y-3">
              <legend className={sectionTitle}>
                <span className="flex items-center gap-2"><Wallet aria-hidden="true" className="size-4 text-teal-800" /> পেমেন্ট পদ্ধতি</span>
              </legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {paymentChoices.map((method) => {
                  const logo = isMobilePaymentMethod(method) ? paymentLogos[method] : null;
                  const Icon = method === "token" ? Coins : Truck;
                  return (
                    <label key={method} className="relative flex min-w-0 cursor-pointer">
                      <input type="radio" name="paymentMethod" value={method} checked={paymentMethod === method}
                        onChange={() => changePayment(method)} className="peer sr-only"
                      />
                      <span className="flex min-h-16 w-full flex-col items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white p-2 text-center text-sm font-semibold leading-snug text-slate-700 hover:border-teal-500 peer-checked:border-teal-700 peer-checked:bg-teal-50 peer-checked:text-teal-900 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700">
                        {logo ? <Image src={logo} alt="" width={28} height={28} unoptimized className="size-7 rounded-md object-contain" /> : <Icon aria-hidden="true" className="size-6" />}
                        {paymentMethodLabels[method]}
                      </span>
                    </label>
                  );
                })}
              </div>

              {usesTokens && (
                <div className="space-y-1.5 rounded-xl border border-teal-100 bg-teal-50 p-3 text-sm text-teal-950">
                  <p>আপনার টোকেন ব্যালেন্স: <strong>{walletBalance === null ? "পাওয়া যাচ্ছে না" : formatProductPrice(walletBalance)}</strong></p>
                  {!zone ? (
                    <p>মোট বিল ও প্রয়োজনীয় টোকেন ব্যালেন্স দেখতে উপরের ডেলিভারি এলাকা বেছে নিন।</p>
                  ) : (
                    <>
                      {grossPayable !== undefined && (
                        <p>অর্ডারের মোট (ডেলিভারি চার্জ {formatProductPrice(deliveryCharge ?? 0)} সহ): <strong>{formatProductPrice(grossPayable)}</strong></p>
                      )}
                      {requiredToken !== null && (
                        <p>
                          প্রয়োজনীয় টোকেন ব্যালেন্স{walletRate > 0 ? ` (${walletRate}% সার্ভিস চার্জসহ)` : ""}:{" "}
                          <strong>{formatProductPrice(requiredToken)}</strong>
                        </p>
                      )}
                      {!tokenAvailable && !retryTokenOrder && walletBalance !== null && (
                        <p className="font-semibold text-red-700">
                          পর্যাপ্ত টোকেন ব্যালেন্স নেই। আপনি চাইলে বিকাশ, নগদ, রকেট বা ক্যাশ অন ডেলিভারিতে আংশিক টোকেন ব্যালেন্স ব্যবহার করতে পারেন।
                        </p>
                      )}
                    </>
                  )}
                  {walletBalance === null && (
                    <button type="button" className={backClass + " bg-white"} disabled={isFetching} onClick={() => void refetch()}>
                      ব্যালেন্স আবার দেখুন
                    </button>
                  )}
                </div>
              )}
              {mobile && charges && payable === undefined && (
                <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">মোট টাকা ও পেমেন্ট নম্বর দেখতে ডেলিভারি এলাকা বেছে নিন।</p>
              )}
              {mobile && destination && payable !== undefined && (
                <MobilePaymentInstructions key={paymentMethod + destination} label={paymentMethodLabels[paymentMethod]} destination={destination} amount={payable}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <OrderField id={senderId} label="প্রেরকের নম্বর" error={errors.senderPhone?.message}>
                      <Input id={senderId} className={inputClass} type="tel" dir="ltr" placeholder="যে নম্বর থেকে পরিশোধ করেছেন" required
                        aria-invalid={Boolean(errors.senderPhone)} aria-describedby={errors.senderPhone ? senderId + "-error" : undefined}
                        {...register("senderPhone", { validate: (value) => !mobile || isPaymentSender(paymentMethod, value) || "পেমেন্ট প্রেরকের সঠিক নম্বর দিন।" })}
                      />
                    </OrderField>
                    <OrderField id={transactionId} label="ট্রানজ্যাকশন আইডি" error={errors.transactionId?.message}>
                      <Input id={transactionId} className={inputClass} dir="ltr" spellCheck={false} autoCapitalize="characters" placeholder="লেনদেনের আইডি" required
                        aria-invalid={Boolean(errors.transactionId)} aria-describedby={errors.transactionId ? transactionId + "-error" : undefined}
                        {...register("transactionId", { validate: (value) => !mobile || Boolean(value.trim()) || "ট্রানজ্যাকশন আইডি লিখুন।" })}
                      />
                    </OrderField>
                  </div>
                </MobilePaymentInstructions>
              )}
            </fieldset>
          </fieldset>
        )}
      </div>

      <footer className="shrink-0 space-y-2 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
        {deliveryCharge !== undefined && <p className="flex justify-between gap-2 text-sm text-slate-700"><span>ডেলিভারি চার্জ</span><span>{formatProductPrice(deliveryCharge)}</span></p>}
        {walletCanUse && (
          <div className="space-y-1 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-950">
            <label className="flex flex-wrap items-center justify-between gap-2 font-semibold">
              <span>টোকেন ব্যালেন্স ব্যবহার (উপলব্ধ {formatProductPrice(walletBalance ?? 0)})</span>
              <input
                type="text"
                inputMode="decimal"
                dir="ltr"
                placeholder="0"
                value={walletInput}
                onChange={(event) => setWalletInput(event.currentTarget.value)}
                className="w-28 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-right font-normal"
              />
            </label>
            {walletUsed > 0 && (
              <p className="flex flex-wrap items-center gap-2">
                <span>সার্ভিস চার্জ {walletRate}% কেটে অর্ডারে ছাড় {formatProductPrice(walletCredit)}</span>
                {payable === 0 && account && (
                  <button
                    type="button"
                    onClick={() => { setWalletInput(""); changePayment("token"); }}
                    className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    পুরো বিল টোকেন দিয়ে পরিশোধ করুন
                  </button>
                )}
              </p>
            )}
            {walletError && <p role="alert" className="text-red-700">{walletError}</p>}
          </div>
        )}
        {account && isMember && !usesTokens && (fixedItemReward > 0 || (options?.purchaseRewardRate ?? 0) > 0) ? (
          <p className="text-sm text-teal-800">
            {fixedItemReward > 0 && !hasAnyItemWithoutFixedReward
              ? `ডেলিভারির পর শপিং ব্যালেন্সে যোগ হবে ${formatProductPrice(fixedItemReward)}।`
              : fixedItemReward > 0
                ? `ডেলিভারির পর ${formatProductPrice(fixedItemReward)} এবং বাকি পণ্যে ${options?.purchaseRewardRate ?? 2}% শপিং টোকেন পাবেন।`
                : `ডেলিভারির পর ${options?.purchaseRewardRate}% শপিং টোকেন আপনার শপিং ব্যালেন্সে যোগ হবে।`}
          </p>
        ) : null}
        {orderError && (
          <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            <p>{orderError}</p>
            {account && (uncertainCashOrder || retryTokenOrder) && <Link href="/user-dashboard/orders" className="font-semibold underline">আমার অর্ডার দেখুন</Link>}
          </div>
        )}
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <button type="button" className={backClass} disabled={isSubmitting} onClick={onBack}>{backLabel}</button>
          <button type="submit" className={submitClass} disabled={isSubmitting || uncertainCashOrder || Boolean(walletError) || !canSubmit || Boolean(optionsError) || !items.length}>
            {isSubmitting ? "অর্ডার জমা হচ্ছে…" : "অর্ডার নিশ্চিত করুন" + (paymentLabel ? " · " + paymentLabel : "")}
          </button>
        </div>
      </footer>
    </form>
  );
}
