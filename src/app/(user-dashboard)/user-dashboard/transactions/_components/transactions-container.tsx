import { ArrowLeft, ArrowRight, ReceiptText } from "lucide-react";
import Link from "next/link";
import { getWalletTransactions, walletTransactionsPerPage } from "@/lib/backend-wallet";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { transactionsHref } from "../../_components/dashboard-links";
import DashboardListState from "../../_components/dashboard-list-state";
import TransactionRows from "./transaction-rows";

const pageLink = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-teal-800 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700";

function pageHref(page: number) {
  return page === 1 ? transactionsHref : `${transactionsHref}?page=${page}`;
}

export default async function TransactionsContainer({ page }: { page: number }) {
  const { accessToken } = await getDashboardUser();
  const result = await getWalletTransactions(accessToken, page);
  const transactions = result.ok ? result.result.data : null;
  const nextPage = transactions?.length === walletTransactionsPerPage;

  return (
    <section aria-labelledby="wallet-transactions-title" className="mx-auto max-w-5xl space-y-4 pt-[var(--dashboard-gutter)]">
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-6 sm:py-4">
        <h2 id="wallet-transactions-title" className="mb-2 font-bold text-slate-900">ওয়ালেটের লেনদেন</h2>
        {transactions?.length ? <TransactionRows transactions={transactions} /> : (
          <DashboardListState
            icon={<ReceiptText className="size-5" />}
            message={transactions ? "এই পৃষ্ঠায় কোনো লেনদেন নেই।" : "লেনদেনের তথ্য লোড করা যায়নি।"}
            retry={!transactions}
          />
        )}
      </div>
      {(page > 1 || nextPage) && (
        <nav aria-label="লেনদেনের পৃষ্ঠা" className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-sm text-slate-600">পৃষ্ঠা {page.toLocaleString("bn-BD")}</span>
          <div className="flex flex-wrap gap-2">
            {page > 1 && <Link href={pageHref(page - 1)} prefetch={false} className={pageLink}><ArrowLeft aria-hidden="true" className="size-4" /> আগের পৃষ্ঠা</Link>}
            {nextPage && <Link href={pageHref(page + 1)} prefetch={false} className={pageLink}>পরের পৃষ্ঠা <ArrowRight aria-hidden="true" className="size-4" /></Link>}
          </div>
        </nav>
      )}
    </section>
  );
}
