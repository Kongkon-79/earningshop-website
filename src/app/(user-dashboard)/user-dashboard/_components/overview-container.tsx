import {
  ArrowRight, Banknote, BriefcaseBusiness, CircleCheck, CirclePlay, Coins, GitBranch, Inbox, Megaphone,
  Repeat2, Share2, ShieldCheck, ShoppingBag, UsersRound, Wallet,
} from "lucide-react";
import Link from "next/link";
import ProductGrid from "@/app/(website)/_components/product-grid";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { getDashboardOverview } from "@/lib/dashboard-overview";
import { getDashboardMembership } from "@/lib/membership";
import { getSubAdminSummary } from "@/lib/backend-reselling";
import TransactionRows from "../transactions/_components/transaction-rows";
import { generationHref, referralHref, transactionsHref, withdrawHref } from "./dashboard-links";
import DashboardListState from "./dashboard-list-state";
import DashboardReferralCard from "./dashboard-referral-card";
import DashboardBannerSlider from "./dashboard-banner-slider";
import TopEarnersCard from "./top-earners-card";

const numberFormat = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });

function formatAmount(value: number | null | undefined, currency = "") {
  return value == null ? "—" : `${currency}${numberFormat.format(value)}`;
}

export default async function OverviewContainer() {
  const user = await getDashboardUser();
  const {
    balance, totalEarnings, taskRewards, referralBonus, adjustmentCredits, adjustmentDebits, directReferrals, pending, approved,
    recentTransactions, incomes, settings, topEarners, banners, tokenBalance,
  } = await getDashboardOverview(user.accessToken);
  const { isMember, isSubAdmin } = await getDashboardMembership();
  const subAdmin = isSubAdmin ? await getSubAdminSummary(user.accessToken) : null;
  const incomeBoxes = [
    { title: "রেফার ইনকাম", value: incomes?.referral, icon: Share2 },
    { title: "জেনারেশন ইনকাম", value: incomes?.generation, icon: GitBranch },
    { title: "রিসেলিং ইনকাম", value: incomes?.reselling, icon: Repeat2 },
    // Client: token & tasks are only for package members.
    ...(isMember ? [{ title: "টাস্ক ইনকাম", value: incomes?.task, icon: BriefcaseBusiness }] : []),
    ...(isMember ? [{ title: "শপিং ইনকাম", value: incomes?.purchase, icon: ShoppingBag, hint: settings ? `প্রতি ক্রয়ে ${numberFormat.format(settings.purchaseRewardRate)}%` : undefined }] : []),
    { title: "অন্যান্য ইনকাম", value: incomes?.other, icon: Coins, hint: "সাব-অ্যাডমিন বোনাস, অন্যান্য কাজ ইত্যাদি" },
  ];
  const statsAll = [
    {
      title: "মোট আয়",
      value: formatAmount(totalEarnings, "৳"),
      detail: [
        taskRewards === null ? null : "কাজের রিওয়ার্ড " + formatAmount(taskRewards, "৳"),
        referralBonus === null ? null : "সরাসরি রেফারেল " + formatAmount(referralBonus, "৳"),
      ].filter(Boolean).join(" · ") || "আয়ের তথ্য পাওয়া যায়নি",
      icon: Wallet,
    },
    { title: "সরাসরি রেফারেল", value: formatAmount(directReferrals), detail: directReferrals === null ? "গণনার তথ্য পাওয়া যায়নি" : "১ম জেনারেশন", icon: UsersRound },
    { title: "পেন্ডিং কাজ", value: formatAmount(pending), detail: "যাচাইয়ের অপেক্ষায়", icon: BriefcaseBusiness },
    { title: "অ্যাপ্রুভড কাজ", value: formatAmount(approved), detail: "সর্বমোট", icon: CircleCheck },
  ];
  // Work stats (pending/approved tasks) only make sense for members.
  const stats = isMember ? statsAll : statsAll.slice(0, 2);
  const quickActions = [
    { label: "উইথড্র", icon: Banknote, href: withdrawHref },
    ...(isMember ? [
      { label: "কাজ (পার্মানেন্ট)", icon: BriefcaseBusiness, href: "/user-dashboard/permanent-works" },
    ] : []),
    { label: "জেনারেশন", icon: GitBranch, href: generationHref },
    { label: "ভিডিও", icon: CirclePlay, href: "/user-dashboard/videos" },
  ];

  return (
    <div className="space-y-4 pt-[var(--dashboard-gutter)] sm:space-y-5">
      {settings?.notice && (
        <section aria-labelledby="notice-title" role="status" className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <Megaphone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber-700" />
          <div className="min-w-0">
            <h2 id="notice-title" className="font-bold">{settings.notice.title || "নোটিশ বোর্ড"}</h2>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{settings.notice.text}</p>
          </div>
        </section>
      )}

      <DashboardBannerSlider banners={banners} />

      <section aria-labelledby="overview-welcome-title" className="rounded-2xl bg-teal-900 bg-gradient-to-br from-emerald-900 via-teal-800 to-teal-700 px-4 py-5 text-white sm:p-6 lg:p-7">
        <p className="text-sm font-semibold text-emerald-100">আপনার ড্যাশবোর্ড</p>
        <h2 id="overview-welcome-title" className="mt-2 text-xl font-bold leading-snug [overflow-wrap:anywhere] sm:text-2xl">
          স্বাগতম, {user.fullName}
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-teal-50">
          ব্যালেন্স, রেফারেল, কাজ ও উইথড্রের তথ্য এক জায়গায় দেখুন।
        </p>
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-stretch gap-3">
            {isMember ? (
              <div id="token-balance" tabIndex={-1} className="min-w-0 max-w-full scroll-mt-32 rounded-xl bg-white/15 px-3 py-2">
                <p className="text-xs font-medium text-teal-50">টোকেন ব্যালেন্স</p>
                <p className="text-xl font-bold tabular-nums [overflow-wrap:anywhere]">{formatAmount(tokenBalance, "৳")}</p>
              </div>
            ) : (
              <Link href="/user-dashboard/packages" className="min-w-0 max-w-full self-center rounded-xl bg-amber-300 px-3 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-200">
                প্যাকেজ কিনে কাজ ও টোকেন আনলক করুন →
              </Link>
            )}
            {/* Client: total income shown big in the welcome box. */}
            <a href="#income-title" className="min-w-[10rem] flex-1 rounded-xl bg-white/20 px-4 py-2.5 ring-1 ring-white/30 hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:max-w-sm">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-50">
                <Wallet aria-hidden="true" className="size-4" /> মোট ইনকাম
              </span>
              <span className="block text-3xl font-bold tabular-nums leading-tight [overflow-wrap:anywhere] sm:text-4xl">{formatAmount(totalEarnings, "৳")}</span>
            </a>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <div id="reward-balance" tabIndex={-1} className="min-w-0 max-w-full scroll-mt-32 rounded-xl bg-white/15 px-3 py-2">
              <p className="text-xs font-medium text-teal-50">উপলব্ধ ওয়ালেট ব্যালেন্স</p>
              <p className="text-xl font-bold tabular-nums [overflow-wrap:anywhere]">{formatAmount(balance, "৳")}</p>
              {(adjustmentCredits != null || adjustmentDebits != null) && (
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-teal-50">
                  ব্যালেন্স সমন্বয় {adjustmentCredits != null ? "+" + formatAmount(adjustmentCredits, "৳") : ""}
                  {adjustmentCredits != null && adjustmentDebits != null ? " · " : ""}
                  {adjustmentDebits != null ? "−" + formatAmount(adjustmentDebits, "৳") : ""}
                </p>
              )}
            </div>
            <Link href={withdrawHref} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/90 px-3 text-sm font-semibold text-teal-950 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              উইথড্র করুন
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {isSubAdmin && (
        <Link
          href="/user-dashboard/sub-admin"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-indigo-900 to-indigo-700 p-4 text-white hover:from-indigo-800 sm:p-5"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15"><ShieldCheck aria-hidden="true" className="size-5" /></span>
            <span className="min-w-0">
              <span className="block text-sm text-indigo-100">আপনি সাব-অ্যাডমিন · সাব-অ্যাডমিন ইনকাম</span>
              <span className="block text-2xl font-bold tabular-nums">{formatAmount(subAdmin?.totalEarned, "৳")}</span>
              <span className="block text-xs text-indigo-100">{subAdmin ? `${numberFormat.format(subAdmin.activatedCount)}টি একাউন্ট এক্টিভ থেকে` : "তথ্য পাওয়া যায়নি"}</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold">সাব-অ্যাডমিন প্যানেল <ArrowRight aria-hidden="true" className="size-4" /></span>
        </Link>
      )}

      <section aria-labelledby="income-title" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="income-title" className="text-xl font-bold text-slate-900 sm:text-2xl">আমার ইনকাম</h2>
          {settings && (
            <p className="text-sm text-slate-600">নোট: উইথড্র/টোকেন ব্যবহারে সার্ভিস চার্জ {numberFormat.format(settings.serviceChargeRate)}%</p>
          )}
        </div>
        <dl className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {incomeBoxes.map(({ title, value, icon: Icon, hint }) => (
            <div key={title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
              <dt className="flex min-h-9 items-center justify-between gap-1.5 text-xs font-medium text-slate-700 sm:text-sm">
                {title}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-800">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              </dt>
              <dd className="mt-2 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">{formatAmount(value, "৳")}</dd>
              {hint && <dd className="mt-1 text-xs text-slate-600">{hint}</dd>}
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="overview-products-title" className="space-y-3 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h2 id="overview-products-title" className="text-xl font-bold leading-snug text-slate-900 sm:text-2xl">বেবি প্রোডাক্ট</h2>
          <Link
            href="/user-dashboard/products"
            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-teal-900 shadow-sm hover:border-teal-300 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            সব প্রোডাক্ট দেখুন
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </div>
        <ProductGrid variant="overview" />
      </section>

      <dl id="task-summary" aria-label="অ্যাকাউন্ট ও কাজের সারাংশ" className="grid scroll-mt-32 grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ title, value, detail, icon: Icon }) => (
          <div key={title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <dt className="flex min-h-9 items-center justify-between gap-1.5 text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
              {title}
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-800">
                <Icon aria-hidden="true" className="size-4" />
              </span>
            </dt>
            <dd className="mt-2 text-xl font-bold tabular-nums text-slate-900 [overflow-wrap:anywhere] sm:text-2xl">{value}</dd>
            <dd className="mt-1 text-xs leading-relaxed text-slate-600">{detail}</dd>
          </div>
        ))}
      </dl>

      <TopEarnersCard earners={topEarners} showAllHref="/user-dashboard/top-earners" />

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <DashboardReferralCard referralCode={user.referralCode} detailsHref={referralHref} />

        <section aria-labelledby="recent-transactions-title" className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="recent-transactions-title" className="font-bold text-slate-900">সাম্প্রতিক লেনদেন</h2>
            <Link href={transactionsHref} prefetch={false} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-teal-800 hover:underline focus-visible:outline-teal-700">
              সব দেখুন <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="mt-2">
            {recentTransactions?.length ? <TransactionRows transactions={recentTransactions} /> : (
              <DashboardListState
                icon={<Inbox className="size-5" />}
                message={recentTransactions ? "এখনও কোনো লেনদেন নেই।" : "লেনদেনের তথ্য পাওয়া যায়নি।"}
                retry={!recentTransactions}
              />
            )}
          </div>
        </section>
      </div>

      <section aria-label="দ্রুত অ্যাকশন" className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
        <a href="#task-summary" className="flex min-h-16 flex-col items-start justify-center gap-1.5 rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-900 shadow-sm hover:border-teal-300 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:p-4">
          <BriefcaseBusiness aria-hidden="true" className="size-5 text-teal-800" />
          কাজের হিসাব দেখুন
        </a>
        {quickActions.map(({ label, icon: Icon, href }) => (
          <Link key={label} href={href} className="flex min-h-16 flex-col items-start justify-center gap-1.5 rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-900 shadow-sm hover:border-teal-300 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:p-4">
            <Icon aria-hidden="true" className="size-5 text-teal-800" />
            {label}
          </Link>

        ))}
      </section>
    </div>
  );
}
