import type { WalletTransaction } from "@/lib/backend-wallet";
import { cn } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const amountFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });
const typeLabels = {
  task_reward: "কাজের রিওয়ার্ড",
  generation_commission: "জেনারেশন কমিশন",
  withdrawal: "উইথড্র",
  adjustment: "ব্যালেন্স সমন্বয়",
  referral_income: "রেফার ইনকাম",
  subadmin_income: "সাব-অ্যাডমিন ইনকাম",
  other_work_income: "অন্যান্য কাজের ইনকাম",
  reselling_income: "রিসেলিং ইনকাম",
  purchase_reward: "শপিং ইনকাম (ক্রয় রিওয়ার্ড)",
  order_payment: "অর্ডারে ব্যালেন্স ব্যবহার",
  order_refund: "অর্ডার বাতিল – ব্যালেন্স ফেরত",
};
const statusDetails = {
  pending: { label: "পেন্ডিং", color: "bg-amber-50 text-amber-800" },
  paid: { label: "পেইড", color: "bg-emerald-50 text-emerald-800" },
  rejected: { label: "প্রত্যাখ্যাত", color: "bg-rose-50 text-rose-800" },
};

export default function TransactionRows({ transactions }: { transactions: WalletTransaction[] }) {
  return (
    <ul className="divide-y divide-slate-100">
      {transactions.map((transaction) => {
        const { _id, type, amount, status, createdAt, level, adjustmentType, serviceCharge, netAmount, note } = transaction;
        const date = createdAt ? Date.parse(createdAt) : NaN;
        const withdrawal = type === "withdrawal";
        const badge = withdrawal && status ? statusDetails[status] : null;
        const debit = amount < 0 || adjustmentType === "debit" || type === "order_payment" || withdrawal && (status === "pending" || status === "paid");
        const credit = !withdrawal && !debit && amount > 0;
        const label = type === "adjustment" && adjustmentType
            ? adjustmentType === "credit" ? "ব্যালেন্সে যোগ" : "ব্যালেন্স থেকে বিয়োগ"
            : typeLabels[type];

        return (
          <li key={`${type}-${_id}`} className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 text-sm">
            <div className="min-w-0 flex-1 basis-32 [overflow-wrap:anywhere]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold text-slate-900">{label}</span>
                {type === "generation_commission" && level != null && (
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-900">লেভেল {amountFormat.format(level)}</span>
                )}
                {badge && <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", badge.color)}>{badge.label}</span>}
              </div>
              {Number.isFinite(date) && (
                <time dateTime={createdAt ?? undefined} className="mt-0.5 block text-xs text-slate-600">{dateFormat.format(date)}</time>
              )}
              {type === "order_payment" && serviceCharge != null && serviceCharge > 0 && (
                <span className="mt-1 block text-xs text-slate-600">সার্ভিস চার্জ ৳{amountFormat.format(serviceCharge)}</span>
              )}
              {withdrawal && (serviceCharge != null || netAmount != null) && (
                <span className="mt-1 block text-xs text-slate-600">
                  {serviceCharge != null && <>চার্জ ৳{amountFormat.format(serviceCharge)}</>}
                  {serviceCharge != null && netAmount != null && " · "}
                  {netAmount != null && <>হাতে পাবেন ৳{amountFormat.format(netAmount)}</>}
                </span>
              )}
              {note && <span className="mt-1 block whitespace-pre-line text-xs text-slate-600">নোট: {note}</span>}
            </div>
            <span className={cn(
              "ml-auto min-w-0 max-w-full text-right font-semibold tabular-nums [overflow-wrap:anywhere]",
              debit ? "text-rose-700" : credit ? "text-emerald-800" : "text-slate-600",
            )}>
              {debit ? "−" : credit ? "+" : ""}৳{amountFormat.format(Math.abs(amount))}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
