import { z } from "zod";
import { isCheckoutPhone, mobilePaymentMethods, normalizeCheckoutPhone } from "./checkout";

export const minimumWithdrawal = 0.01;
export const withdrawalServiceChargeRate = 7;

export const withdrawalInput = z.object({
  amount: z.number().min(minimumWithdrawal).max(Number.MAX_SAFE_INTEGER / 100).multipleOf(0.01),
  paymentMethod: mobilePaymentMethods,
  phoneNumber: z.string().refine(isCheckoutPhone, "সঠিক মোবাইল অ্যাকাউন্ট নম্বর দিন।").transform(normalizeCheckoutPhone),
});

export type WithdrawalInput = z.output<typeof withdrawalInput>;
