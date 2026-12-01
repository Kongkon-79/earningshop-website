import { Inbox } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "./order-data";

export const orderStatusLabels = {
  pending: "অপেক্ষমাণ",
  confirmed: "নিশ্চিত",
  shipped: "পাঠানো হয়েছে",
  delivered: "ডেলিভারি হয়েছে",
  cancelled: "বাতিল",
} satisfies Record<OrderStatus, string>;

const orderColors: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-900",
  confirmed: "bg-blue-50 text-blue-800",
  shipped: "bg-indigo-50 text-indigo-800",
  delivered: "bg-emerald-50 text-emerald-900",
  cancelled: "bg-red-50 text-red-800",
};

const date = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

export function orderDate(value?: string | null) {
  const time = value ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? undefined : date.format(time);
}

export const linkClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

export function OrderBadge({ status }: { status: OrderStatus }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", orderColors[status])}>{orderStatusLabels[status]}</span>;
}

export function OrdersNotice({ status, retryHref }: { status?: number; retryHref?: string }) {
  const login = status === 401 || status === 403;
  return (
    <div className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-4 text-center">
      <Inbox aria-hidden="true" className="size-7 text-slate-500" />
      <p role={status ? "alert" : "status"} className="font-semibold text-slate-700">
        {login ? "অর্ডার দেখতে সক্রিয় ইউজার অ্যাকাউন্টে লগইন করুন।" : status === 404 ? "অর্ডারটি পাওয়া যায়নি।" : status ? "অর্ডারের তথ্য লোড করা যায়নি।" : "এই তালিকায় কোনো অর্ডার নেই।"}
      </p>
      {login ? <Link href="/login?callbackUrl=%2Fuser-dashboard%2Forders" className={linkClass}>লগইন করুন</Link>
        : retryHref && status !== 404 ? <a href={retryHref} className={linkClass}>আবার চেষ্টা করুন</a>
        : !status && <Link href="/user-dashboard/products" className={linkClass}>প্রোডাক্ট দেখুন</Link>}
    </div>
  );
}
