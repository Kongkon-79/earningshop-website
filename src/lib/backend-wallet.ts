import { z } from "zod";
import { backendApiUrl } from "./backend-url";
import { mobilePaymentMethods } from "./checkout";
import type { WithdrawalInput } from "./withdrawals";

const objectId = z.string().regex(/^[0-9a-f]{24}$/i);
const walletBalance = z.object({
  success: z.literal(true),
  data: z.object({
    balance: z.number(),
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
  paymentMethod: mobilePaymentMethods,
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
  type: z.enum(["task_reward", "generation_commission", "withdrawal", "adjustment"]),
  status: z.enum(["pending", "paid", "rejected"]).nullish(),
  level: z.number().int().nullish(),
  adjustmentType: z.enum(["credit", "debit"]).nullish(),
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
