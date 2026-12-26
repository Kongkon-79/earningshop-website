import { ArrowLeft, ArrowRight, Banknote } from "lucide-react";
import Link from "next/link";
import type { Withdrawal } from "@/lib/backend-wallet";
import { withdrawalMethodLabels } from "@/lib/withdrawals";
import { formatProductPrice } from "@/lib/product-catalog";
import { cn } from "@/lib/utils";
import { withdrawHref } from "../../_components/dashboard-links";
import DashboardListState from "../../_components/dashboard-list-state";

const statusDetails = {
  pending: { label: "যাচাইয়ের অপেক্ষায়", color: "bg-amber-50 text-amber-900" },
  paid: { label: "পেমেন্ট হয়েছে", color: "bg-emerald-50 text-emerald-900" },
  rejected: { label: "প্রত্যাখ্যাত", color: "bg-red-50 text-red-800" },
} satisfies Record<Withdrawal["status"], { label: string; color: string }>;

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const pageLink = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-teal-900 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

function historyHref(page: number) {
  return `${withdrawHref}${page > 1 ? `?page=${page}` : ""}#withdrawal-history`;
}

export default function WithdrawHistory({ withdrawals, page, pageCount }: { withdrawals: Withdrawal[] | null; page: number; pageCount: number }) {
  return (
    <section id="withdrawal-history" aria-labelledby="withdraw-history-title" className="min-w-0 scroll-mt-32 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-start-1 lg:row-start-2 lg:p-6">
      <h2 id="withdraw-history-title" className="text-lg font-bold text-slate-900">আমার রিকোয়েস্ট</h2>
      {withdrawals?.length ? (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {withdrawals.map((withdrawal) => {
            const status = statusDetails[withdrawal.status];
            const timestamp = withdrawal.createdAt ? Date.parse(withdrawal.createdAt) : NaN;
            return (
              <li key={withdrawal._id} className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 p-3 sm:p-4">
                <div className="min-w-0 flex-1 basis-44 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="break-all font-bold tabular-nums text-slate-900">{formatProductPrice(withdrawal.amount)}</span>
                    <span className="text-sm text-slate-600">{withdrawalMethodLabels[withdrawal.paymentMethod]}{withdrawal.source === "token" ? " · টোকেন" : withdrawal.source === "work" ? " · কাজ (চার্জ নেই)" : ""}</span>
                  </div>
                  <p className="flex flex-wrap gap-x-2 text-sm text-slate-600">
                    <bdi dir="ltr" className="[overflow-wrap:anywhere]">{withdrawal.phoneNumber}</bdi>
                    {Number.isFinite(timestamp) && <time dateTime={withdrawal.createdAt ?? undefined}>{dateFormat.format(timestamp)}</time>}
                  </p>
                  {(withdrawal.serviceCharge != null || withdrawal.netAmount != null) && (
                    <p className="flex flex-wrap gap-x-2 text-sm text-slate-600">
                      {withdrawal.serviceCharge != null && <span>চার্জ {formatProductPrice(withdrawal.serviceCharge)}{withdrawal.serviceChargeRate != null && ` (${withdrawal.serviceChargeRate}%)`}</span>}
                      {withdrawal.netAmount != null && <span>হাতে পাবেন <strong className="font-semibold text-emerald-800">{formatProductPrice(withdrawal.netAmount)}</strong></span>}
                    </p>
                  )}
                  {withdrawal.paymentReference && (
                    <p className="text-xs text-slate-600 [overflow-wrap:anywhere]">
                      পেমেন্ট রেফারেন্স <bdi className="font-semibold text-slate-800">{withdrawal.paymentReference}</bdi>
                    </p>
                  )}
                  {withdrawal.status === "rejected" && withdrawal.note && (
                    <p className="text-sm text-slate-700 [overflow-wrap:anywhere]">{withdrawal.note}</p>
                  )}
                </div>
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", status.color)}>{status.label}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <DashboardListState
          icon={<Banknote className="size-5" />}
          message={withdrawals ? "কোনো রিকোয়েস্ট নেই" : "উইথড্র রিকোয়েস্ট লোড করা যায়নি।"}
          retry={withdrawals === null}
        />
      )}

      {pageCount > 1 && (
        <nav aria-label="উইথড্র রিকোয়েস্টের পেজ" className="flex flex-wrap items-center justify-center gap-2.5">
          {page > 1 && (
            <Link href={historyHref(page - 1)} prefetch={false} className={pageLink}>
              <ArrowLeft aria-hidden="true" className="size-4" /> আগের পেজ
            </Link>
          )}
          <span aria-current="page" className="text-sm text-slate-600">{page.toLocaleString("bn-BD")} / {pageCount.toLocaleString("bn-BD")}</span>
          {page < pageCount && (
            <Link href={historyHref(page + 1)} prefetch={false} className={pageLink}>
              পরের পেজ <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
