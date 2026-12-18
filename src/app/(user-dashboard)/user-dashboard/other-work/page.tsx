import { ArrowRight, ClipboardList } from "lucide-react";
import Link from "next/link";
import { getMyOtherWork, otherWorkPerPage } from "@/lib/backend-other-work";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { getDashboardMembership } from "@/lib/membership";
import { cn } from "@/lib/utils";
import DashboardListState from "../_components/dashboard-list-state";
import MemberLock from "../_components/member-lock";
import OtherWorkForm from "./_components/other-work-form";

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const amountFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });
const statuses = {
  pending: { label: "যাচাইয়ের অপেক্ষায়", color: "bg-amber-50 text-amber-800" },
  approved: { label: "ব্যালেন্সে যোগ হয়েছে", color: "bg-emerald-50 text-emerald-800" },
  rejected: { label: "বাতিল", color: "bg-rose-50 text-rose-800" },
};

export default async function OtherWorkPage({ searchParams }: { searchParams?: { page?: string } }) {
  const page = /^\d{1,6}$/.test(searchParams?.page ?? "") ? Math.max(1, Number(searchParams?.page)) : 1;
  const user = await getDashboardUser();
  const membership = await getDashboardMembership();
  if (!membership.isMember) return <MemberLock feature="অন্যান্য কাজ" />;
  const history = await getMyOtherWork(user.accessToken, page);
  const pageCount = history ? Math.max(1, Math.ceil(history.meta.total / otherWorkPerPage)) : 1;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 pt-[var(--dashboard-gutter)] sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm">
        <p className="font-medium text-emerald-950">
          পার্মানেন্ট কাজ থেকে টাকা তুলেছেন? নির্দিষ্ট কাজের তালিকা থেকেও সরাসরি উইথড্র স্ক্রিনশট জমা দিতে পারেন।
        </p>
        <Link
          href="/user-dashboard/permanent-works"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
        >
          কাজ (পার্মানেন্ট) <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
      <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-2">
      <OtherWorkForm />
      <section aria-labelledby="other-work-history-title" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:p-6">
        <h2 id="other-work-history-title" className="text-lg font-bold text-slate-900">আমার জমা</h2>
        {!history ? (
          <DashboardListState icon={<ClipboardList className="size-5" />} message="তালিকা লোড করা যায়নি।" retry />
        ) : history.data.length === 0 ? (
          <DashboardListState icon={<ClipboardList className="size-5" />} message="এখনও কিছু জমা দেননি।" />
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {history.data.map((item) => {
              const status = statuses[item.status];
              return (
                <li key={item._id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.workName}</p>
                    <p className="text-xs text-slate-600">
                      {item.claimedAmount != null ? `দাবি ৳${amountFormat.format(item.claimedAmount)}` : ""}
                      {item.claimedAmount != null && item.createdAt ? " · " : ""}
                      {item.createdAt ? dateFormat.format(new Date(item.createdAt)) : ""}
                    </p>
                    {item.adminNote && <p className="mt-1 text-xs text-slate-600">অ্যাডমিন নোট: {item.adminNote}</p>}
                    <a href={item.screenshotUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-teal-800 hover:underline">স্ক্রিনশট দেখুন</a>
                  </div>
                  <div className="text-right">
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", status.color)}>{status.label}</span>
                    {item.status === "approved" && item.approvedAmount != null && (
                      <p className="mt-1 font-bold tabular-nums text-emerald-800">+৳{amountFormat.format(item.approvedAmount)}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {pageCount > 1 && (
          <nav aria-label="পেজ" className="mt-3 flex justify-between text-sm font-semibold text-teal-800">
            {page > 1 ? <Link href={`/user-dashboard/other-work?page=${page - 1}`}>← আগের</Link> : <span />}
            {page < pageCount ? <Link href={`/user-dashboard/other-work?page=${page + 1}`}>পরের →</Link> : <span />}
          </nav>
        )}
      </section>
      </div>
    </div>
  );
}
