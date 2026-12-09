import { Repeat2 } from "lucide-react";
import Link from "next/link";
import { getMyResells, resellPerPage } from "@/lib/backend-reselling";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { getDashboardMembership } from "@/lib/membership";
import { cn } from "@/lib/utils";
import DashboardListState from "../_components/dashboard-list-state";
import MemberLock from "../_components/member-lock";
import ResellForm from "./_components/resell-form";

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const amountFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });
const statuses = {
  pending: { label: "যাচাইয়ের অপেক্ষায়", color: "bg-amber-50 text-amber-800" },
  approved: { label: "সেল নিশ্চিত", color: "bg-emerald-50 text-emerald-800" },
  rejected: { label: "বাতিল", color: "bg-rose-50 text-rose-800" },
};

export default async function ResellingPage({ searchParams }: { searchParams?: { page?: string } }) {
  const page = /^\d{1,6}$/.test(searchParams?.page ?? "") ? Math.max(1, Number(searchParams?.page)) : 1;
  const user = await getDashboardUser();
  const membership = await getDashboardMembership();
  if (!membership.isMember) return <MemberLock feature="রিসেলিং" />;
  const history = await getMyResells(user.accessToken, page);
  const pageCount = history ? Math.max(1, Math.ceil(history.meta.total / resellPerPage)) : 1;

  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-4 pt-[var(--dashboard-gutter)] sm:gap-5 lg:grid-cols-2">
      <ResellForm />
      <section aria-labelledby="resell-history-title" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:p-6">
        <h2 id="resell-history-title" className="text-lg font-bold text-slate-900">আমার রিসেলিং</h2>
        {!history ? (
          <DashboardListState icon={<Repeat2 className="size-5" />} message="তালিকা লোড করা যায়নি।" retry />
        ) : history.data.length === 0 ? (
          <DashboardListState icon={<Repeat2 className="size-5" />} message="এখনও কোনো রিসেলিং জমা দেননি।" />
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {history.data.map((item) => {
              const status = statuses[item.status];
              return (
                <li key={item._id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.productName ?? item.productCode} <span className="font-normal text-slate-500">({item.productCode})</span></p>
                    {item.createdAt && <p className="text-xs text-slate-600">{dateFormat.format(new Date(item.createdAt))}</p>}
                    {item.adminNote && <p className="mt-1 text-xs text-slate-600">অ্যাডমিন নোট: {item.adminNote}</p>}
                    <a href={item.screenshotUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-teal-800 hover:underline">স্ক্রিনশট দেখুন</a>
                  </div>
                  <div className="text-right">
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", status.color)}>{status.label}</span>
                    {item.status === "approved" && item.rewardAmount != null && (
                      <p className="mt-1 font-bold tabular-nums text-emerald-800">+৳{amountFormat.format(item.rewardAmount)}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {pageCount > 1 && (
          <nav aria-label="পেজ" className="mt-3 flex justify-between text-sm font-semibold text-teal-800">
            {page > 1 ? <Link href={`/user-dashboard/reselling?page=${page - 1}`}>← আগের</Link> : <span />}
            {page < pageCount ? <Link href={`/user-dashboard/reselling?page=${page + 1}`}>পরের →</Link> : <span />}
          </nav>
        )}
      </section>
    </div>
  );
}
