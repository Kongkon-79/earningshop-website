import { Wallet } from "lucide-react";
import { redirect } from "next/navigation";
import { getMyWithdrawals, getPublicSettings, getWalletBalance } from "@/lib/backend-wallet";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { getDashboardMembership } from "@/lib/membership";
import { formatProductPrice } from "@/lib/product-catalog";
import { withdrawHref } from "../../_components/dashboard-links";
import DashboardListState from "../../_components/dashboard-list-state";
import WithdrawForm from "./withdraw-form";
import WithdrawHistory from "./withdraw-history";

export default async function WithdrawContainer({ page }: { page: number }) {
  const user = await getDashboardUser();
  if (user.role !== "user") {
    return (
      <div className="pt-[var(--dashboard-gutter)]">
        <DashboardListState icon={<Wallet className="size-5" />} message="উইথড্র করতে ইউজার অ্যাকাউন্টে লগইন করুন।" />
      </div>
    );
  }

  const [wallet, history, settings, membership] = await Promise.all([
    getWalletBalance(user.accessToken),
    getMyWithdrawals(user.accessToken, page),
    getPublicSettings(),
    getDashboardMembership(),
  ]);
  const balance = wallet.ok ? wallet.result.data : null;
  const pageCount = history.ok ? Math.max(1, Math.ceil(history.result.meta.total / history.result.meta.limit)) : 1;
  if (history.ok && page > pageCount) redirect(pageCount === 1 ? withdrawHref : `${withdrawHref}?page=${pageCount}`);

  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-4 pt-[var(--dashboard-gutter)] sm:gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr] [&>section]:min-w-0">
      {balance ? (
        <section aria-labelledby="wallet-balance-title" className="min-h-32 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white sm:p-5 lg:p-6">
          <h2 id="wallet-balance-title" className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Wallet aria-hidden="true" className="size-4 shrink-0" />
            উপলব্ধ ব্যালেন্স
          </h2>
          <p className="mt-2 break-all text-3xl font-bold tabular-nums sm:text-4xl">{formatProductPrice(balance.balance)}</p>
          {balance.pendingWithdrawals > 0 && (
            <p className="mt-2 text-sm text-slate-200">যাচাইয়ের অপেক্ষায় {formatProductPrice(balance.pendingWithdrawals)}</p>
          )}
        </section>
      ) : (
        <section aria-label="উপলব্ধ ব্যালেন্স">
          <DashboardListState icon={<Wallet className="size-5" />} message="উইথড্র ব্যালেন্স লোড করা যায়নি।" retry />
        </section>
      )}

      <WithdrawForm
        balance={balance ? balance.mainBalance ?? balance.balance : null}
        tokenBalance={membership.isMember ? balance?.tokenBalance ?? null : null}
        historyPage={page}
        serviceChargeRate={settings?.serviceChargeRate}
        tokenChargeRate={settings?.tokenWithdrawChargeRate}
        minWithdrawal={settings?.minWithdrawal}
      />
      <WithdrawHistory withdrawals={history.ok ? history.result.data : null} page={page} pageCount={pageCount} />
    </div>
  );
}
