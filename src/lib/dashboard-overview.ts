import { z } from "zod";
import { getGenerationSummary } from "./backend-generations";
import { backendApiUrl } from "./backend-url";
import { getTaskRewardBalance, getWalletBalance, getWalletTransactions } from "./backend-wallet";

const submissionCount = z.object({
  success: z.literal(true),
  meta: z.object({ total: z.number().int().nonnegative() }),
});

async function countSubmissions(accessToken: string, status: "pending" | "approved") {
  try {
    const query = new URLSearchParams({ status, limit: "1" });
    const response = await fetch(backendApiUrl("/task/submissions/me", query), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    return submissionCount.safeParse(await response.json()).data?.meta.total ?? null;
  } catch {
    return null;
  }
}

export async function getDashboardOverview(accessToken: string) {
  const [wallet, taskRewards, pending, approved, generations, transactions] = await Promise.all([
    getWalletBalance(accessToken),
    getTaskRewardBalance(accessToken),
    countSubmissions(accessToken, "pending"),
    countSubmissions(accessToken, "approved"),
    getGenerationSummary(accessToken),
    getWalletTransactions(accessToken, 1, 4),
  ]);
  const walletData = wallet.ok ? wallet.result.data : null;
  const totalEarnings = walletData?.taskRewards != null && walletData.generationCommission != null
    ? walletData.taskRewards + walletData.generationCommission
    : null;

  return {
    balance: walletData?.balance ?? null,
    totalEarnings,
    taskRewards: taskRewards.ok ? taskRewards.result.data.balance : walletData?.taskRewards ?? null,
    referralBonus: walletData?.referralBonus ?? null,
    adjustmentCredits: walletData?.adjustmentCredits ?? null,
    adjustmentDebits: walletData?.adjustmentDebits ?? null,
    directReferrals: generations?.levels.find(({ level }) => level === 1)?.totalMembers ?? null,
    pending,
    approved,
    recentTransactions: transactions.ok ? transactions.result.data : null,
  };
}
