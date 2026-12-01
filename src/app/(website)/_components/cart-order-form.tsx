"use client";

<<<<<<< HEAD
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Coins, Copy, MapPin, Truck, Wallet } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type ReactElement, type ReactNode } from "react";
=======
import { useQuery } from "@tanstack/react-query";
import { MapPin, Truck, Wallet } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
<<<<<<< HEAD
  checkoutEmail, checkoutOptions, checkoutReceipt, deliveryZones, isCheckoutPhone, isMobilePaymentMethod,
  isPaymentSender, normalizeCheckoutPhone, paymentMethodLabels, type CheckoutInput, type CheckoutReceipt,
} from "@/lib/checkout";
import { formatProductPrice, formatTokens } from "@/lib/product-catalog";
import { getTokenCheckoutAttempt } from "@/lib/token-checkout-attempt";
=======
  checkoutOptions,
  checkoutReceipt,
  deliveryZones,
  isCheckoutPhone,
  normalizeCheckoutPhone,
  type CheckoutInput,
  type CheckoutReceipt,
} from "@/lib/checkout";
import { formatProductPrice } from "@/lib/product-catalog";
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5

type DeliveryFields = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  deliveryZone: CheckoutInput["deliveryZone"] | "";
  senderPhone: string;
  transactionId: string;
};

type CartOrderFormProps = {
  summary: ReactNode;
<<<<<<< HEAD
  items: Array<{ id: string; quantity: number; tokenPrice: number | null; rewardTokens: number }>;
  total: number;
  requireAccount: boolean;
  onBack: () => void;
  backLabel?: string;
  onBusyChange: (busy: boolean) => void;
  onCompleted: (receipt: CheckoutReceipt, account: boolean) => void;
};
=======
  items: Array<{ id: string; quantity: number }>;
  total: number;
  onBack: () => void;
  onBusyChange: (busy: boolean) => void;
  onCompleted: (receipt: CheckoutReceipt) => void;
};

const payments = {
  bkash: { label: "বিকাশ", logo: "/assets/images/payment-methods/bkash.png" },
  nagad: { label: "নগদ", logo: "/assets/images/payment-methods/nagad.png" },
  rocket: { label: "রকেট", logo: "/assets/images/payment-methods/rocket.png" },
  cod: { label: "ক্যাশ অন ডেলিভারি", logo: null },
} as const;
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5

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
<<<<<<< HEAD
const uncertain = "অর্ডারের ফল নিশ্চিত করা যায়নি। আবার জমা দেওয়ার আগে অর্ডারের অবস্থা যাচাই করুন।";
=======
const unclearOrder = "অর্ডারের ফল নিশ্চিত করা যায়নি। আবার জমা দেওয়ার আগে অর্ডারের অবস্থা যাচাই করুন।";
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5

function OrderField({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactElement<{ required?: boolean }> }) {
  return (
    <div className="min-w-0">
<<<<<<< HEAD
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
        {label}
        {children.props.required && <span aria-hidden="true" className="ms-1 text-red-700">*</span>}
      </label>
=======
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">{label}</label>
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
      {children}
      {error && <p id={id + "-error"} role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

<<<<<<< HEAD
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
=======
function responseMessage(data: unknown, fallback: string) {
  if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
    return data.message;
  }
  return fallback;
}

async function loadOptions(signal: AbortSignal) {
  const response = await fetch("/api/orders", { cache: "no-store", signal });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error(responseMessage(data, unavailable));
  const parsed = checkoutOptions.safeParse(data);
  if (!parsed.success) throw new Error(unavailable);
  return parsed.data;
}

export default function CartOrderForm(props: CartOrderFormProps) {
  const { data: session, status } = useSession();
  const user = session?.user;
  if (status === "authenticated" && user?.role === "user") {
    return <CheckoutForm {...props} fullName={user.fullName ?? ""} phone={user.phoneNumber ?? ""} />;
  }

  return (
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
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
<<<<<<< HEAD
      <button type="button" className={backClass} onClick={props.onBack}>{props.backLabel ?? "কার্টে ফিরুন"}</button>
=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
    </div>
  );
}

<<<<<<< HEAD
type CheckoutAccount = { id: string; email: string; fullName: string; phoneNumber?: string };

function CheckoutForm({ summary, items, total, account, onBack, backLabel = "কার্টে ফিরুন", onBusyChange, onCompleted }: CartOrderFormProps & { account?: CheckoutAccount }) {
  const id = useId();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<CheckoutInput["paymentMethod"]>("cod");
  const [orderError, setOrderError] = useState("");
  const [uncertainCashOrder, setUncertainCashOrder] = useState(false);
  const [retryTokenOrder, setRetryTokenOrder] = useState(false);
  const submitting = useRef(false);
  const queryKey = ["checkout-options", account?.id ?? "guest"];
  const { data: options, error: optionsError, isFetching, refetch } = useQuery({
    queryKey,
    queryFn: ({ signal }) => loadOptions(Boolean(account), signal),
    retry: false,
  });
  const { register, handleSubmit, resetField, watch, formState: { errors, isSubmitting } } = useForm<DeliveryFields>({
    defaultValues: { fullName: account?.fullName ?? "", email: account?.email ?? "", phone: account?.phoneNumber ?? "", address: "", deliveryZone: "", senderPhone: "", transactionId: "" },
  });

  const zone = watch("deliveryZone");
  const usesTokens = paymentMethod === "token";
  const mobile = isMobilePaymentMethod(paymentMethod);
  const tokenCost = items.reduce((sum, item) => sum + (item.tokenPrice ?? Number.NaN) * item.quantity, 0);
  const tokenEligible = Number.isSafeInteger(tokenCost) && tokenCost > 0;
  const tokenAvailable = options?.tokenBalance != null && options.tokenBalance >= tokenCost;
  const rewards = items.reduce((sum, item) => sum + item.rewardTokens * item.quantity, 0);
  const charges = options?.deliveryCharges;
  const deliveryCharge = !usesTokens && zone ? charges?.[zone] : undefined;
  const payable = deliveryCharge === undefined ? undefined : Math.round((total + deliveryCharge) * 100) / 100;
  const selectedPayment = options?.paymentMethods.find(({ method }) => method === paymentMethod);
  const destination = selectedPayment?.number;
  const cashUnavailable = !charges
    ? "ডেলিভারি চার্জ এখন পাওয়া যাচ্ছে না। চার্জ পাওয়া গেলে অর্ডার জমা দিতে পারবেন।"
    : options && !options.paymentMethods.length ? "পেমেন্ট পদ্ধতি এখন পাওয়া যাচ্ছে না।" : null;
  const paymentChoices: CheckoutInput["paymentMethod"][] = options?.paymentMethods.map(({ method }) => method) ?? [];
  if (account) paymentChoices.push("token");

  const canSubmit = usesTokens
    ? Boolean(account && tokenEligible && (options?.tokenBalance != null || retryTokenOrder))
    : Boolean(selectedPayment && charges && !uncertainCashOrder);

  function changePayment(method: CheckoutInput["paymentMethod"]) {
    resetField("senderPhone");
    resetField("transactionId");
    setPaymentMethod(method);
    setOrderError("");
  }

  async function submit(fields: DeliveryFields) {
    if (submitting.current || !canSubmit || !items.length || optionsError || (!usesTokens && !fields.deliveryZone)) return;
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
        paymentMethod,
        ...(fields.deliveryZone && !usesTokens ? { deliveryZone: fields.deliveryZone } : {}),
        ...(mobile ? {
=======
function CheckoutForm({ summary, items, total, fullName, phone, onBack, onBusyChange, onCompleted }: CartOrderFormProps & { fullName: string; phone: string }) {
  const id = useId();
  const [paymentMethod, setPaymentMethod] = useState<CheckoutInput["paymentMethod"]>("cod");
  const [orderError, setOrderError] = useState("");
  const submitting = useRef(false);
  const { data: options, error: optionsError, isFetching, refetch } = useQuery({
    queryKey: ["checkout-options"],
    queryFn: ({ signal }) => loadOptions(signal),
    retry: false,
  });
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<DeliveryFields>({
    defaultValues: { fullName, phone, address: "", deliveryZone: "", senderPhone: "", transactionId: "" },
  });
  const zone = watch("deliveryZone");
  const deliveryCharge = options && zone ? options.deliveryCharges[zone] : undefined;
  const payable = deliveryCharge === undefined ? undefined : Math.round((total + deliveryCharge) * 100) / 100;
  const selectedPayment = options?.paymentMethods.find(({ method }) => method === paymentMethod);

  async function submit(fields: DeliveryFields) {
    if (submitting.current || !fields.deliveryZone || !selectedPayment || optionsError || !items.length) return;
    submitting.current = true;
    onBusyChange(true);
    setOrderError("");
    try {
      const body: CheckoutInput = {
        items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
        customerName: fields.fullName.trim(),
        phoneNumber: normalizeCheckoutPhone(fields.phone),
        deliveryAddress: fields.address.trim(),
        deliveryZone: fields.deliveryZone,
        paymentMethod,
        ...(paymentMethod !== "cod" ? {
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
          senderPhone: normalizeCheckoutPhone(fields.senderPhone),
          transactionId: fields.transactionId.trim(),
        } : {}),
      };
<<<<<<< HEAD
      const attempt = usesTokens && account ? await getTokenCheckoutAttempt(account.id, order) : null;
      if (attempt && !attempt.isRetry && !tokenAvailable) {
        attempt.finish();
        setOrderError("অর্ডারের জন্য পর্যাপ্ত টোকেন নেই।");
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
=======
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        setOrderError(responseMessage(data, unclearOrder));
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
        return;
      }
      const receipt = checkoutReceipt.safeParse(data);
      if (!receipt.success) {
<<<<<<< HEAD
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
=======
        setOrderError(unclearOrder);
        return;
      }
      onCompleted(receipt.data);
    } catch {
      setOrderError(unclearOrder);
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
    } finally {
      submitting.current = false;
      onBusyChange(false);
    }
  }

  const nameId = id + "-name";
<<<<<<< HEAD
  const emailId = id + "-email";
=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
  const phoneId = id + "-phone";
  const addressId = id + "-address";
  const zoneId = id + "-zone";
  const senderId = id + "-sender";
  const transactionId = id + "-transaction";
<<<<<<< HEAD
  const paymentLabel = usesTokens && tokenEligible ? formatTokens(tokenCost) : payable === undefined ? "" : formatProductPrice(payable);
=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5

  return (
    <form className="flex min-h-0 flex-col" aria-busy={isSubmitting} noValidate onSubmit={handleSubmit(submit)}>
      <div className="min-h-0 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
        {summary}
<<<<<<< HEAD
        {!account && (
          <p className="text-sm text-slate-700">অতিথি হিসেবে অর্ডার করছেন। টোকেন ব্যবহার করতে <Link href="/login?callbackUrl=%2Fproducts" className="font-semibold text-teal-800 underline">লগইন করুন</Link>।</p>
        )}
        {optionsError ? (
          <div role="alert" className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            <p>{optionsError instanceof Error ? optionsError.message : unavailable}</p>
            <button type="button" className={backClass + " bg-white"} disabled={isFetching} onClick={() => void refetch()}>আবার চেষ্টা করুন</button>
=======
        {optionsError ? (
          <div role="alert" className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            <p>{optionsError.message || unavailable}</p>
            <button type="button" className={backClass + " bg-white"} disabled={isFetching} onClick={() => void refetch()}>
              {isFetching ? "লোড হচ্ছে…" : "আবার চেষ্টা করুন"}
            </button>
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
          </div>
        ) : !options ? (
          <p role="status" className="text-sm text-slate-700">ডেলিভারি চার্জ ও পেমেন্ট পদ্ধতি লোড হচ্ছে…</p>
        ) : (
<<<<<<< HEAD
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
                {!usesTokens && charges && (
                  <div className="sm:col-span-2">
                    <OrderField id={zoneId} label="ডেলিভারি এলাকা" error={errors.deliveryZone?.message}>
                      <select id={zoneId} className={inputClass + " w-full rounded-xl border border-slate-300"} required
                        aria-invalid={Boolean(errors.deliveryZone)} aria-describedby={errors.deliveryZone ? zoneId + "-error" : undefined}
                        {...register("deliveryZone", { validate: (value) => usesTokens || Boolean(value) || "ডেলিভারি এলাকা বেছে নিন।" })}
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
=======
          <fieldset disabled={isSubmitting} className="min-w-0 space-y-5">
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
                  <OrderField id={addressId} label="সম্পূর্ণ ঠিকানা" error={errors.address?.message}>
                    <Textarea id={addressId} className={inputClass} autoComplete="street-address" placeholder="বাসা, রোড, এলাকা, থানা ও জেলা" rows={2} required
                      aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? addressId + "-error" : undefined}
                      {...register("address", { validate: (value) => Boolean(value.trim()) || "ডেলিভারির সম্পূর্ণ ঠিকানা লিখুন।" })}
                    />
                  </OrderField>
                </div>
                <div className="sm:col-span-2">
                  <OrderField id={zoneId} label="ডেলিভারি এলাকা" error={errors.deliveryZone?.message}>
                    <select id={zoneId} className={inputClass + " w-full rounded-xl border border-slate-300"} required
                      aria-invalid={Boolean(errors.deliveryZone)} aria-describedby={errors.deliveryZone ? zoneId + "-error" : undefined}
                      {...register("deliveryZone", { required: "ডেলিভারি এলাকা বেছে নিন।" })}
                    >
                      <option value="">এলাকা বেছে নিন</option>
                      {Object.entries(deliveryZones).map(([key, label]) => (
                        <option key={key} value={key}>{label} · {formatProductPrice(options.deliveryCharges[key as keyof typeof deliveryZones])}</option>
                      ))}
                    </select>
                  </OrderField>
                </div>
              </div>
            </section>

            <fieldset className="min-w-0">
              <legend className={sectionTitle}>
                <span className="flex items-center gap-2"><Wallet aria-hidden="true" className="size-4 text-teal-800" /> পেমেন্ট পদ্ধতি</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {options.paymentMethods.map(({ method }) => {
                  const { label, logo } = payments[method];
                  return (
                    <label key={method} className="relative flex min-w-[7rem] flex-1 cursor-pointer">
                      <input type="radio" name="paymentMethod" value={method} checked={paymentMethod === method}
                        onChange={() => setPaymentMethod(method)} className="peer sr-only"
                      />
                      <span className="flex min-h-16 w-full flex-col items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white p-2 text-center text-sm font-semibold leading-snug text-slate-700 hover:border-teal-500 peer-checked:border-teal-700 peer-checked:bg-teal-50 peer-checked:text-teal-900 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700">
                        {logo ? <Image src={logo} alt="" width={28} height={28} unoptimized className="size-7 rounded-md object-contain" /> : <Truck aria-hidden="true" className="size-6" />}
                        {label}
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
                      </span>
                    </label>
                  );
                })}
              </div>
<<<<<<< HEAD

              {usesTokens && (
                <div className="space-y-1 rounded-xl border border-teal-100 bg-teal-50 p-3 text-sm text-teal-950">
                  <p>টোকেন ব্যালেন্স <strong>{options.tokenBalance === null ? "পাওয়া যাচ্ছে না" : formatTokens(options.tokenBalance)}</strong></p>
                  {tokenEligible && <p>এই অর্ডারে প্রয়োজন <strong>{formatTokens(tokenCost)}</strong></p>}
                  {!tokenEligible ? <p>কার্টের সব প্রোডাক্টে টোকেন মূল্য থাকলে এই পদ্ধতি ব্যবহার করা যাবে।</p>
                    : !tokenAvailable && !retryTokenOrder && options.tokenBalance !== null ? <p>পর্যাপ্ত টোকেন নেই।</p> : null}
                  {tokenEligible && <p>টোকেন অর্ডারে ডেলিভারি চার্জ ৳০।</p>}
                  {options.tokenBalance === null && <button type="button" className={backClass + " bg-white"} disabled={isFetching} onClick={() => void refetch()}>ব্যালেন্স আবার দেখুন</button>}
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
=======
              {selectedPayment?.number && (
                <div className="mt-3 space-y-3 rounded-xl border border-teal-100 bg-teal-50 p-3">
                  <p className="text-sm text-teal-950">
                    {payable !== undefined ? formatProductPrice(payable) + " পাঠান " : "ডেলিভারি এলাকা বেছে নিয়ে মোট টাকা দেখুন। পেমেন্ট নম্বর "}
                    <bdi className="font-semibold">{selectedPayment.number}</bdi>
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <OrderField id={senderId} label="যে নম্বর থেকে পাঠিয়েছেন" error={errors.senderPhone?.message}>
                      <Input id={senderId} className={inputClass} type="tel" placeholder="০১XXXXXXXXX" required
                        aria-invalid={Boolean(errors.senderPhone)} aria-describedby={errors.senderPhone ? senderId + "-error" : undefined}
                        {...register("senderPhone", { validate: (value) => paymentMethod === "cod" || isCheckoutPhone(value) || "পেমেন্ট পাঠানোর নম্বর লিখুন।" })}
                      />
                    </OrderField>
                    <OrderField id={transactionId} label="ট্রানজ্যাকশন আইডি" error={errors.transactionId?.message}>
                      <Input id={transactionId} className={inputClass} placeholder="লেনদেনের আইডি" required
                        aria-invalid={Boolean(errors.transactionId)} aria-describedby={errors.transactionId ? transactionId + "-error" : undefined}
                        {...register("transactionId", { validate: (value) => paymentMethod === "cod" || Boolean(value.trim()) || "ট্রানজ্যাকশন আইডি লিখুন।" })}
                      />
                    </OrderField>
                  </div>
                </div>
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
              )}
            </fieldset>
          </fieldset>
        )}
      </div>

      <footer className="shrink-0 space-y-2 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
        {deliveryCharge !== undefined && <p className="flex justify-between gap-2 text-sm text-slate-700"><span>ডেলিভারি চার্জ</span><span>{formatProductPrice(deliveryCharge)}</span></p>}
<<<<<<< HEAD
        {account && !usesTokens && rewards > 0 && <p className="text-sm text-teal-800">ডেলিভারির পর রিওয়ার্ড {formatTokens(rewards)}</p>}
        {orderError && (
          <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            <p>{orderError}</p>
            {account && (uncertainCashOrder || retryTokenOrder) && <Link href="/user-dashboard/orders" className="font-semibold underline">আমার অর্ডার দেখুন</Link>}
          </div>
        )}
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <button type="button" className={backClass} disabled={isSubmitting} onClick={onBack}>{backLabel}</button>
          <button type="submit" className={submitClass} disabled={isSubmitting || uncertainCashOrder || !canSubmit || Boolean(optionsError) || !items.length}>
            {isSubmitting ? "অর্ডার জমা হচ্ছে…" : "অর্ডার নিশ্চিত করুন" + (paymentLabel ? " · " + paymentLabel : "")}
=======
        {orderError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{orderError}</p>}
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <button type="button" className={backClass} disabled={isSubmitting} onClick={onBack}>কার্টে ফিরুন</button>
          <button type="submit" className={submitClass} disabled={isSubmitting || !selectedPayment || Boolean(optionsError) || !items.length}>
            {isSubmitting ? "অর্ডার জমা হচ্ছে…" : "অর্ডার নিশ্চিত করুন" + (payable === undefined ? "" : " · " + formatProductPrice(payable))}
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
          </button>
        </div>
      </footer>
    </form>
  );
}
