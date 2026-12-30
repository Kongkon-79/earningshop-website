import { z } from "zod";

export const deliveryZones = {
  inside_dhaka: "ঢাকার ভেতরে",
  outside_dhaka: "ঢাকার বাইরে",
} as const;

export const maxCartLines = 100;
export const maxCartQuantity = 1000;

export const mobilePaymentMethods = z.enum(["bkash", "nagad", "rocket"]);
export const orderPaymentMethod = z.enum(["cod", "token", ...mobilePaymentMethods.options]);
export const orderPaymentStatus = z.enum(["pending", "verified", "refunded"]);

export const paymentMethodLabels = {
  bkash: "বিকাশ",
  nagad: "নগদ",
  rocket: "রকেট",
  cod: "ক্যাশ অন ডেলিভারি",
  token: "টোকেন",
} satisfies Record<z.infer<typeof orderPaymentMethod>, string>;

export const paymentStatusLabels = {
  pending: "যাচাইয়ের অপেক্ষায়",
  verified: "যাচাই হয়েছে",
  refunded: "ফেরত দেওয়া হয়েছে",
} satisfies Record<z.infer<typeof orderPaymentStatus>, string>;

type PaymentMethod = z.infer<typeof orderPaymentMethod>;
type MobilePaymentMethod = z.infer<typeof mobilePaymentMethods>;

export function isMobilePaymentMethod(method: PaymentMethod): method is MobilePaymentMethod {
  return mobilePaymentMethods.safeParse(method).success;
}

const deliveryZone = z.enum(["inside_dhaka", "outside_dhaka"]);
const phoneNumber = z.string().regex(/^(?:\+?88)?01[0-9]{9}$/);
const rocketAccountNumber = z.string().regex(/^(?:\+?88)?01[0-9]{10}$/);
export const checkoutEmail = z.email();
export const orderObjectId = z.string().regex(/^[0-9a-f]{24}$/i);

export function normalizeCheckoutPhone(value: string) {
  return value.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit))).replace(/[\s()-]/g, "");
}

export function isCheckoutPhone(value: string) {
  return phoneNumber.safeParse(normalizeCheckoutPhone(value)).success;
}

export function isPaymentSender(method: PaymentMethod, value: string) {
  const number = normalizeCheckoutPhone(value);
  return phoneNumber.safeParse(number).success
    || (method === "rocket" && rocketAccountNumber.safeParse(number).success);
}

export const checkoutInput = z.strictObject({
  items: z.array(z.strictObject({
    productId: orderObjectId,
    quantity: z.number().int().min(1).max(maxCartQuantity),
  })).min(1).max(maxCartLines),
  customerName: z.string().trim().min(1),
  email: checkoutEmail,
  phoneNumber,
  deliveryAddress: z.string().trim().min(1),
  /** Optional customer note, e.g. size or colour. */
  note: z.string().trim().max(500).optional(),
  deliveryZone: deliveryZone.optional(),
  paymentMethod: orderPaymentMethod,
  senderPhone: z.string().transform(normalizeCheckoutPhone).optional(),
  transactionId: z.string().trim().transform((value) => value.toUpperCase()).optional(),
  checkoutId: z.uuidv4().optional(),
  /** Wallet/token money applied to the order (service charge is deducted from it). */
  walletAmount: z.number().min(0).max(10_000_000).multipleOf(0.01).optional(),
}).refine((input) => {
  if (new Set(input.items.map(({ productId }) => productId.toLowerCase())).size !== input.items.length) return false;
  if (!input.deliveryZone) return false;
  return input.paymentMethod === "token" ? Boolean(input.checkoutId) : true;
}).refine(
  (input) => !isMobilePaymentMethod(input.paymentMethod) || Boolean(input.senderPhone && isPaymentSender(input.paymentMethod, input.senderPhone)),
  { path: ["senderPhone"], message: "পেমেন্ট প্রেরকের সঠিক নম্বর দিন।" },
).refine(
  (input) => !isMobilePaymentMethod(input.paymentMethod) || Boolean(input.transactionId),
  { path: ["transactionId"], message: "ট্রানজ্যাকশন আইডি দিন।" },
);

export const deliveryCharges = z.object({
  inside_dhaka: z.number().nonnegative(),
  outside_dhaka: z.number().nonnegative(),
  currency: z.literal("BDT"),
});

export const paymentMethods = z.array(z.discriminatedUnion("method", [
  z.object({ method: z.literal("cod"), number: z.null() }),
  z.object({ method: mobilePaymentMethods, number: z.string().trim().min(1) }),
]));

export const tokenBalance = z.object({ tokenBalance: z.number().nonnegative() });

export const checkoutOptions = z.object({
  deliveryCharges: deliveryCharges.nullable(),
  paymentMethods,
  isMember: z.boolean().optional(),
  tokenBalance: tokenBalance.shape.tokenBalance.nullable(),
  walletBalance: z.number().nullable().optional(),
  serviceChargeRate: z.number().nullable().optional(),
  purchaseRewardRate: z.number().nullable().optional(),
});

export const checkoutReceipt = z.object({
  _id: orderObjectId,
  totalPrice: z.number().nonnegative(),
  paymentMethod: orderPaymentMethod,
  paymentStatus: orderPaymentStatus.optional(),
  transactionId: z.string().nullish(),
  deliveryCharge: z.number().nonnegative().default(0),
  tokensSpent: z.number().int().nonnegative().default(0),
  rewardTokens: z.number().nonnegative().default(0),
  walletAmountUsed: z.number().nonnegative().default(0),
  walletServiceCharge: z.number().nonnegative().default(0),
  walletCredit: z.number().nonnegative().default(0),
  purchaseReward: z.number().nonnegative().default(0),
});

export type CheckoutInput = z.infer<typeof checkoutInput>;
export type CheckoutReceipt = z.infer<typeof checkoutReceipt>;
