import Link from "next/link";
import { getTopEarners } from "@/lib/backend-wallet";
import { cn } from "@/lib/utils";
import TopEarnersCard from "../_components/top-earners-card";

export default async function TopEarnersPage({ searchParams }: { searchParams?: { period?: string } }) {
  const period = searchParams?.period === "month" ? "month" : "all";
  const earners = await getTopEarners(50, period);
  const tab = (value: "all" | "month", label: string) => (
    <Link
      href={value === "all" ? "/user-dashboard/top-earners" : "/user-dashboard/top-earners?period=month"}
      aria-current={period === value ? "page" : undefined}
      className={cn("rounded-full px-3 py-1.5 text-sm font-semibold", period === value ? "bg-teal-800 text-white" : "bg-white text-slate-700 hover:bg-teal-50")}
    >
      {label}
    </Link>
  );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 pt-[var(--dashboard-gutter)]">
      <div className="flex gap-2">{tab("all", "সর্বকালের")}{tab("month", "এই মাসের")}</div>
      <TopEarnersCard earners={earners} title={period === "month" ? "এই মাসের টপ ইনকাম" : "টপ ইনকাম লিস্ট"} />
    </div>
  );
}
