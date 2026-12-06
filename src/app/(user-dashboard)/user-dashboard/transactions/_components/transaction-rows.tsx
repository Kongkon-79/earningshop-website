import type { WalletTransaction } from "@/lib/backend-wallet";
import { cn } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const amountFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });
const typeLabels = {
  task_reward: "কাজের রিওয়ার্ড",
  generation_commission: "জেনারেশন কমিশন",
  withdrawal: "উইথড্র",
};
const statusDetails = {
  pending: { label: "পেন্ডিং", color: "bg-amber-50 text-amber-800" },
  paid: { label: "পেইড", color: "bg-emerald-50 text-emerald-800" },
  rejected: { label: "প্রত্যাখ্যাত", color: "bg-rose-50 text-rose-800" },
};

export default function TransactionRows({ transactions }: { transactions: WalletTransaction[] }) {
  return (
    <ul className="divide-y divide-slate-100">
      {transactions.map(({ _id, type, amount, status, createdAt }) => {
        const date = createdAt ? Date.parse(createdAt) : NaN;
        const withdrawal = type === "withdrawal";
        const badge = withdrawal && status ? statusDetails[status] : null;
        const debit = amount < 0 || withdrawal && (status === "pending" || status === "paid");
        const credit = !withdrawal && amount > 0;

        return (
          <li key={`${type}-${_id}`} className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 text-sm">
            <div className="min-w-0 flex-1 basis-32 [overflow-wrap:anywhere]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold text-slate-900">{typeLabels[type]}</span>
                {badge && <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", badge.color)}>{badge.label}</span>}
              </div>
              {Number.isFinite(date) && (
                <time dateTime={createdAt ?? undefined} className="mt-0.5 block text-xs text-slate-600">{dateFormat.format(date)}</time>
              )}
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
