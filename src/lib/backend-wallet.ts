import { z } from "zod";
import { backendApiUrl } from "./backend-url";
import { withdrawalMethods, type WithdrawalInput } from "./withdrawals";

const objectId = z.string().regex(/^[0-9a-f]{24}$/i);
const walletBalance = z.object({
  success: z.literal(true),
  data: z.object({
    balance: z.number(),
    tokenBalance: z.number().optional(),
    mainBalance: z.number().optional(),
    totalIncome: z.number().optional(),
    referralIncome: z.number().optional(),
    generationIncome: z.number().optional(),
    resellingIncome: z.number().optional(),
    purchaseReward: z.number().optional(),
    workIncome: z.number().optional(),
    otherIncome: z.number().optional(),
    subAdminIncome: z.number().optional(),
    orderWalletUsed: z.number().optional(),
    taskRewards: z.number().optional(),
    generationCommission: z.number().optional(),
    referralBonus: z.number().optional(),
    adjustmentCredits: z.number().optional(),
    adjustmentDebits: z.number().optional(),
    pendingWithdrawals: z.number().nonnegative(),
    paidWithdrawals: z.number().nonnegative().optional(),
    currency: z.literal("BDT"),
  }),
});
const taskRewardBalance = z.object({
  success: z.literal(true),
  data: z.object({ balance: z.number(), currency: z.literal("BDT") }),
});
const withdrawal = z.object({
  _id: objectId,
  amount: z.number().positive(),
  serviceChargeRate: z.number().nonnegative().nullish(),
  serviceCharge: z.number().nonnegative().nullish(),
  netAmount: z.number().nonnegative().nullish(),
  phoneNumber: z.string(),
  paymentMethod: withdrawalMethods,
  source: z.enum(["main", "token", "work"]).nullish(),
  status: z.enum(["pending", "paid", "rejected"]),
  paymentReference: z.string().nullish(),
  note: z.string().nullish(),
  createdAt: z.string().nullish(),
});
const withdrawalList = z.object({
  success: z.literal(true),
  data: z.array(withdrawal),
  meta: z.object({
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
  }),
});
const submittedWithdrawal = z.object({
  success: z.literal(true),
  data: withdrawal.extend({ userId: objectId }),
});

const transaction = z.object({
  _id: objectId,
  amount: z.number(),
  type: z.enum([
    "task_reward", "generation_commission", "withdrawal", "adjustment",
    "referral_income", "subadmin_income", "reselling_income", "other_work_income", "purchase_reward", "order_payment", "order_refund",
  ]),
  status: z.enum(["pending", "paid", "rejected"]).nullish(),
  level: z.number().int().nullish(),
  adjustmentType: z.enum(["credit", "debit"]).nullish(),
  source: z.enum(["main", "token", "work"]).nullish(),
  serviceCharge: z.number().nullish(),
  netAmount: z.number().nullish(),
  note: z.string().nullish(),
  createdAt: z.string().nullish(),
});
const transactionList = z.object({
  success: z.literal(true),
  data: z.array(transaction),
});

export type Withdrawal = z.infer<typeof withdrawal>;
export type WalletTransaction = z.infer<typeof transaction>;
export const walletTransactionsPerPage = 12;

async function walletRequest<T>(
  accessToken: string,
  path: string,
  schema: z.ZodType<T>,
  options?: { query?: URLSearchParams; withdrawal?: WithdrawalInput },
) {
  const input = options?.withdrawal;
  try {
    const response = await fetch(backendApiUrl(path, options?.query), {
      method: input ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(input ? { "Content-Type": "application/json" } : {}),
      },
      body: input ? JSON.stringify(input) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(input ? 15000 : 8000),
    });
    if (!response.ok) return { ok: false as const, status: response.status };

    const result = schema.safeParse(await response.json());
    return result.success
      ? { ok: true as const, result: result.data }
      : { ok: false as const, status: 502 };
  } catch {
    return { ok: false as const, status: 502 };
  }
}

export function getWalletBalance(accessToken: string) {
  return walletRequest(accessToken, "/wallet/balance", walletBalance);
}

export function getTaskRewardBalance(accessToken: string) {
  return walletRequest(accessToken, "/task/rewards/balance", taskRewardBalance);
}

export function getWalletTransactions(accessToken: string, page: number, limit = walletTransactionsPerPage) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  return walletRequest(accessToken, "/wallet/transactions", transactionList, { query });
}

export function getMyWithdrawals(accessToken: string, page: number) {
  const query = new URLSearchParams({ page: String(page), limit: "8" });
  return walletRequest(accessToken, "/wallet/withdrawals/me", withdrawalList, { query });
}

export function requestWithdrawal(accessToken: string, input: WithdrawalInput) {
  return walletRequest(accessToken, "/wallet/withdrawals", submittedWithdrawal, { withdrawal: input });
}

// ---------- Public settings (service charge, reward %, notice board) ----------
const publicSettings = z.object({
  success: z.literal(true),
  data: z.object({
    serviceChargeRate: z.number(),
    tokenWithdrawChargeRate: z.number().optional(),
    purchaseRewardRate: z.number(),
    minWithdrawal: z.number(),
    // Token balance has its own minimum (admin sets, default ৳50).
    tokenMinWithdrawal: z.number().default(50),
    notice: z.object({ title: z.string(), text: z.string() }).nullable(),
  }),
});
export type PublicSettings = z.infer<typeof publicSettings>["data"];

export async function getPublicSettings(): Promise<PublicSettings | null> {
  try {
    const response = await fetch(backendApiUrl("/settings/public"), { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    return publicSettings.safeParse(await response.json()).data?.data ?? null;
  } catch {
    return null;
  }
}

// ---------- Top earners leaderboard ----------
const topEarners = z.object({
  success: z.literal(true),
  data: z.object({
    period: z.enum(["all", "month"]),
    data: z.array(z.object({
      rank: z.number(),
      userId: z.string(),
      fullName: z.string(),
      profilePicture: z.string().nullish(),
      totalIncome: z.number(),
      workIncome: z.number(),
      resellingIncome: z.number(),
    })),
  }),
});
export type TopEarner = z.infer<typeof topEarners>["data"]["data"][number];

export async function getTopEarners(limit = 10, period: "all" | "month" = "all"): Promise<TopEarner[] | null> {
  try {
    const query = new URLSearchParams({ limit: String(limit), period });
    const response = await fetch(backendApiUrl("/wallet/top-earners", query), { cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (!response.ok) return null;
    return topEarners.safeParse(await response.json()).data?.data.data ?? null;
  } catch {
    return null;
  }
}
