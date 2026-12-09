import { ShieldCheck } from "lucide-react";
import { getSubAdminPurchases, getSubAdminSummary } from "@/lib/backend-reselling";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { paymentMethodLabels } from "@/lib/checkout";
import DashboardListState from "../_components/dashboard-list-state";
import ApproveButton from "./_components/approve-button";

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
const amountFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });

export default async function SubAdminPage() {
  const user = await getDashboardUser();
  const [purchases, summary] = await Promise.all([
    getSubAdminPurchases(user.accessToken),
    getSubAdminSummary(user.accessToken),
  ]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 pt-[var(--dashboard-gutter)]">
      <section className="rounded-2xl bg-gradient-to-br from-indigo-900 to-indigo-700 p-4 text-white sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold"><ShieldCheck aria-hidden="true" className="size-5" /> সাব-অ্যাডমিন প্যানেল</h2>
        <p className="mt-1 text-sm text-indigo-100">
          আপনার টিমে (আপনার নিচের যেকোনো লেভেলে) কেউ প্যাকেজ কিনে এক্টিভ হলে আপনি সাব-অ্যাডমিন বোনাস পাবেন। তবে আপনার নিচে আরেকজন সাব-অ্যাডমিন থাকলে, তার টিমের বোনাস তিনি পাবেন। এই টাকা আপনার মূল ব্যালেন্সে যোগ হয়, উইথড্র করা যায়।
        </p>
        {summary && (
          <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl bg-white/15 p-3">
              <dt className="text-xs text-indigo-100">মোট সাব-অ্যাডমিন ইনকাম</dt>
              <dd className="text-xl font-bold tabular-nums">৳{amountFormat.format(summary.totalEarned)}</dd>
            </div>
            <div className="rounded-xl bg-white/15 p-3">
              <dt className="text-xs text-indigo-100">বোনাস পাওয়া একাউন্ট</dt>
              <dd className="text-xl font-bold tabular-nums">{amountFormat.format(summary.activatedCount)}</dd>
            </div>
            <div className="rounded-xl bg-white/15 p-3">
              <dt className="text-xs text-indigo-100">পেন্ডিং একাউন্ট</dt>
              <dd className="text-xl font-bold tabular-nums">{Array.isArray(purchases) ? amountFormat.format(purchases.length) : "—"}</dd>
            </div>
          </dl>
        )}
      </section>

      <h3 className="text-base font-bold text-slate-900">পেন্ডিং একাউন্ট (এক্টিভ করুন)</h3>

      {purchases === "forbidden" ? (
        <DashboardListState icon={<ShieldCheck className="size-5" />} message="এই পেজটি শুধু সাব-অ্যাডমিনদের জন্য। সাব-অ্যাডমিন হতে অ্যাডমিনের সাথে যোগাযোগ করুন।" />
      ) : purchases === null ? (
        <DashboardListState icon={<ShieldCheck className="size-5" />} message="তালিকা লোড করা যায়নি।" retry />
      ) : purchases.length === 0 ? (
        <DashboardListState icon={<ShieldCheck className="size-5" />} message="আপনার ডাউনলাইনে কোনো পেন্ডিং একাউন্ট নেই।" />
      ) : (
        <ul className="space-y-3">
          {purchases.map((purchase) => (
            <li key={purchase._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
              <div className="min-w-0 space-y-0.5">
                <p className="font-bold text-slate-900">{purchase.userId?.fullName ?? "—"}</p>
                <p className="text-slate-600">{purchase.userId?.phoneNumber ?? purchase.userId?.email}</p>
                <p className="text-slate-700">
                  {purchase.packageName} · ৳{amountFormat.format(purchase.amount)} ·{" "}
                  {paymentMethodLabels[purchase.paymentMethod as keyof typeof paymentMethodLabels] ?? purchase.paymentMethod}
                </p>
                {purchase.transactionId && <p className="text-xs text-slate-600" dir="ltr">TrxID: {purchase.transactionId} · {purchase.senderPhone}</p>}
                {purchase.createdAt && <p className="text-xs text-slate-500">{dateFormat.format(new Date(purchase.createdAt))}</p>}
              </div>
              <ApproveButton id={purchase._id} />
            </li>
          ))}
        </ul>
      )}

      {summary && (
        <section aria-labelledby="subadmin-bonus-title" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <h3 id="subadmin-bonus-title" className="text-base font-bold text-slate-900">সাম্প্রতিক সাব-অ্যাডমিন বোনাস</h3>
          {summary.recent.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">এখনও কোনো বোনাস আসেনি। আপনার টিমে কেউ প্যাকেজ এক্টিভ করলে এখানে দেখাবে।</p>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100">
              {summary.recent.map((item) => (
                <li key={item._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.memberName ?? "—"}</p>
                    <p className="text-xs text-slate-600">
                      {item.packageName ?? "প্যাকেজ"}{item.createdAt ? " · " + dateFormat.format(new Date(item.createdAt)) : ""}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums text-emerald-800">+৳{amountFormat.format(item.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
