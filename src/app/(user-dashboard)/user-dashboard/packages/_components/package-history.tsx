import { Clock3 } from "lucide-react";
import type { PackagePurchase } from "@/lib/backend-packages";
import { paymentMethodLabels } from "@/lib/checkout";
import { formatProductPrice } from "@/lib/product-catalog";
import { cn } from "@/lib/utils";
import DashboardListState from "../../_components/dashboard-list-state";

const statusDetails = {
  pending: { label: "যাচাইয়ের অপেক্ষায়", color: "bg-amber-50 text-amber-900" },
  active: { label: "সক্রিয়", color: "bg-emerald-50 text-emerald-900" },
  rejected: { label: "প্রত্যাখ্যাত", color: "bg-red-50 text-red-800" },
} satisfies Record<PackagePurchase["status"], { label: string; color: string }>;

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

export default function PackageHistory({ purchases }: { purchases: PackagePurchase[] | null }) {
  return (
    <section id="package-purchases" aria-labelledby="package-purchases-title" className="min-w-0 scroll-mt-32 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:p-6">
      <h2 id="package-purchases-title" className="text-lg font-bold text-slate-900">আমার পারচেজ</h2>
      {purchases === null ? (
        <DashboardListState icon={<Clock3 className="size-5" />} message="পারচেজের তালিকা লোড করা যায়নি।" retry />
      ) : purchases.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 p-4 text-center sm:min-h-52">
          <span className="mb-3 grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-500">
            <Clock3 aria-hidden="true" className="size-5" />
          </span>
          <p role="status" className="font-semibold text-slate-900">কোনো পারচেজ নেই</p>
          <p className="mt-1 text-sm text-slate-600">প্যাকেজ কিনলে এখানে স্ট্যাটাস দেখা যাবে।</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {purchases.map((purchase) => {
            const status = statusDetails[purchase.status];
            const timestamp = purchase.createdAt ? Date.parse(purchase.createdAt) : NaN;
            return (
              <li key={purchase._id} className="flex min-w-0 flex-wrap items-start justify-between gap-3 p-3 sm:p-4">
                <div className="min-w-0 flex-1 basis-48 space-y-1">
                  <p className="font-bold text-slate-900 [overflow-wrap:anywhere]">{purchase.packageName}</p>
                  <p className="flex flex-wrap gap-x-2 text-sm text-slate-600">
                    <span>{paymentMethodLabels[purchase.paymentMethod]}</span>
                    {purchase.senderPhone && <span>নম্বর <bdi dir="ltr" className="font-semibold text-slate-800">{purchase.senderPhone}</bdi></span>}
                    {purchase.transactionId && <span className="[overflow-wrap:anywhere]">TrxID <bdi className="font-semibold text-slate-800">{purchase.transactionId}</bdi></span>}
                    {Number.isFinite(timestamp) && (
                      <time dateTime={purchase.createdAt ?? undefined}>{dateFormat.format(timestamp)}</time>
                    )}
                  </p>
                  {purchase.status === "rejected" && purchase.rejectionNote && (
                    <p className="text-sm text-slate-700 [overflow-wrap:anywhere]">{purchase.rejectionNote}</p>
                  )}
                  {purchase.note && <p className="text-sm text-slate-600 [overflow-wrap:anywhere]">নোট: {purchase.note}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold tabular-nums text-teal-900">{formatProductPrice(purchase.amount)}</span>
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", status.color)}>{status.label}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
