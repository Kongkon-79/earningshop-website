import { z } from "zod";
import { isCheckoutPhone, normalizeCheckoutPhone } from "./checkout";

export const minimumWithdrawal = 0.01;
/** Fallback only. The live rate comes from GET /settings/public. */
export const withdrawalServiceChargeRate = 7;

/** Client spec: Hand Cash, Bkash, Nagad, Rocket, Mobile Recharge. */
export const withdrawalMethods = z.enum(["hand_cash", "bkash", "nagad", "rocket", "mobile_recharge"]);
export type WithdrawalMethod = z.infer<typeof withdrawalMethods>;
export const withdrawalMethodLabels = {
  hand_cash: "হ্যান্ড ক্যাশ",
  bkash: "বিকাশ",
  nagad: "নগদ",
  rocket: "রকেট",
  mobile_recharge: "মোবাইল রিচার্জ",
} satisfies Record<WithdrawalMethod, string>;

export const withdrawalInput = z.object({
  amount: z.number().min(minimumWithdrawal).max(Number.MAX_SAFE_INTEGER / 100).multipleOf(0.01),
  paymentMethod: withdrawalMethods,
  phoneNumber: z.string().refine(isCheckoutPhone, "সঠিক মোবাইল অ্যাকাউন্ট নম্বর দিন।").transform(normalizeCheckoutPhone),
  /** main = income balance, token = shopping token balance. */
  source: z.enum(["main", "token"]).default("main"),
});

export type WithdrawalInput = z.output<typeof withdrawalInput>;
