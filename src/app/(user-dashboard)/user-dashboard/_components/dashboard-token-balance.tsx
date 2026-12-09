import { Suspense } from "react";
import { getWalletBalance } from "@/lib/backend-wallet";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { formatProductPrice } from "@/lib/product-catalog";

/** Shopping token balance (2% purchase reward pocket), shown in ৳. */
async function TokenBalanceAmount() {
  const user = await getDashboardUser();
  const wallet = user.role === "user" ? await getWalletBalance(user.accessToken) : null;
  const balance = wallet?.ok ? wallet.result.data.tokenBalance ?? null : null;

  return balance === null ? (
    <>
      <span aria-hidden="true">—</span>
      <span className="sr-only">তথ্য পাওয়া যায়নি</span>
    </>
  ) : <>{formatProductPrice(balance)}</>;
}

export default function DashboardTokenBalance() {
  return (
    <Suspense fallback={<span aria-hidden="true">—</span>}>
      <TokenBalanceAmount />
    </Suspense>
  );
}
