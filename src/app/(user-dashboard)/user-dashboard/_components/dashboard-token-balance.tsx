import { Suspense } from "react";
import { getDashboardTokenBalance } from "@/lib/dashboard-auth";
import { formatTokens } from "@/lib/product-catalog";

async function TokenBalanceAmount() {
  const balance = await getDashboardTokenBalance();

  return balance === null ? (
    <>
      <span aria-hidden="true">—</span>
      <span className="sr-only">তথ্য পাওয়া যায়নি</span>
    </>
  ) : <>{formatTokens(balance)}</>;
}

export default function DashboardTokenBalance() {
  return (
    <Suspense fallback={<span aria-hidden="true">—</span>}>
      <TokenBalanceAmount />
    </Suspense>
  );
}
