import { ShieldCheck } from "lucide-react";
import { getSubAdminPurchases } from "@/lib/backend-reselling";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { paymentMethodLabels } from "@/lib/checkout";
import DashboardListState from "../_components/dashboard-list-state";
import ApproveButton from "./_components/approve-button";

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
const amountFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });

export default async function SubAdminPage() {
  const user = await getDashboardUser();
  const purchases = await getSubAdminPurchases(user.accessToken);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 pt-[var(--dashboard-gutter)]">
      <section className="rounded-2xl bg-gradient-to-br from-indigo-900 to-indigo-700 p-4 text-white sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold"><ShieldCheck aria-hidden="true" className="size-5" /> সাব-অ্যাডমিন প্যানেল</h2>
        <p className="mt-1 text-sm text-indigo-100">
          আপনার লিংকের নিচে যত একাউন্ট এক্টিভ হবে, প্রতিটির জন্য আপনি সাব-অ্যাডমিন বোনাস পাবেন। নিচের পেন্ডিং একাউন্টগুলোর পেমেন্ট যাচাই করে নিজেই এক্টিভ করতে পারবেন।
        </p>
      </section>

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
    </div>
  );
}
