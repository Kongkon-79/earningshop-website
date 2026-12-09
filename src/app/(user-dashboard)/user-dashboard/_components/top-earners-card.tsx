import { Trophy } from "lucide-react";
import Link from "next/link";
import type { TopEarner } from "@/lib/backend-wallet";
import { cn } from "@/lib/utils";

const amountFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });
const rankFormat = new Intl.NumberFormat("bn-BD");
const medal = ["bg-amber-100 text-amber-900", "bg-slate-200 text-slate-800", "bg-orange-100 text-orange-900"];

/** Public "Top income" list that every member can see (client spec). */
export default function TopEarnersCard({ earners, title = "টপ ইনকাম লিস্ট", showAllHref }: {
  earners: TopEarner[] | null;
  title?: string;
  showAllHref?: string;
}) {
  return (
    <section aria-labelledby="top-earners-title" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="top-earners-title" className="flex items-center gap-2 font-bold text-slate-900">
          <Trophy aria-hidden="true" className="size-5 text-amber-600" /> {title}
        </h2>
        {showAllHref && (
          <Link href={showAllHref} className="text-sm font-semibold text-teal-800 hover:underline">সব দেখুন</Link>
        )}
      </div>
      {!earners ? (
        <p className="mt-3 text-sm text-slate-600">লিস্ট লোড করা যায়নি।</p>
      ) : earners.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">এখনও কোনো ইনকাম নেই।</p>
      ) : (
        <ol className="mt-3 divide-y divide-slate-100">
          {earners.map((earner) => (
            <li key={earner.userId} className="flex items-center gap-3 py-2.5 text-sm">
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full font-bold tabular-nums", medal[earner.rank - 1] ?? "bg-teal-50 text-teal-900")}>
                {rankFormat.format(earner.rank)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{earner.fullName}</p>
                <p className="text-xs text-slate-600">
                  কাজ ৳{amountFormat.format(earner.workIncome)} · রিসেলিং ৳{amountFormat.format(earner.resellingIncome)}
                </p>
              </div>
              <span className="font-bold tabular-nums text-emerald-800">৳{amountFormat.format(earner.totalIncome)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
