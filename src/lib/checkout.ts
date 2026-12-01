import { z } from "zod";

export const deliveryZones = {
  inside_dhaka: "ঢাকার ভেতরে",
  outside_dhaka: "ঢাকার বাইরে",
} as const;

export const maxCartLines = 100;
export const maxCartQuantity = 1000;

const mobilePaymentMethods = z.enum(["bkash", "nagad", "rocket"]);
<<<<<<< HEAD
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
=======
const paymentMethod = z.enum(["cod", ...mobilePaymentMethods.options]);
const deliveryZone = z.enum(["inside_dhaka", "outside_dhaka"]);
const phoneNumber = z.string().regex(/^(?:\+?88)?01[0-9]{9}$/);
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5

export function normalizeCheckoutPhone(value: string) {
  return value.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit))).replace(/[\s()-]/g, "");
}

export function isCheckoutPhone(value: string) {
  return phoneNumber.safeParse(normalizeCheckoutPhone(value)).success;
}

<<<<<<< HEAD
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
  deliveryZone: deliveryZone.optional(),
  paymentMethod: orderPaymentMethod,
  senderPhone: z.string().transform(normalizeCheckoutPhone).optional(),
  transactionId: z.string().trim().transform((value) => value.toUpperCase()).optional(),
  checkoutId: z.uuidv4().optional(),
}).refine((input) => {
  if (new Set(input.items.map(({ productId }) => productId.toLowerCase())).size !== input.items.length) return false;
  return input.paymentMethod === "token" ? Boolean(input.checkoutId) : Boolean(input.deliveryZone);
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

export const tokenBalance = z.object({ tokenBalance: z.number().int().nonnegative() });

export const checkoutOptions = z.object({
  deliveryCharges: deliveryCharges.nullable(),
  paymentMethods,
  tokenBalance: tokenBalance.shape.tokenBalance.nullable(),
});

export const checkoutReceipt = z.object({
  _id: orderObjectId,
  totalPrice: z.number().nonnegative(),
  paymentMethod: orderPaymentMethod,
  paymentStatus: orderPaymentStatus.optional(),
  transactionId: z.string().nullish(),
  deliveryCharge: z.number().nonnegative().default(0),
  tokensSpent: z.number().int().nonnegative().default(0),
  rewardTokens: z.number().int().nonnegative().default(0),
});

export type CheckoutInput = z.infer<typeof checkoutInput>;
=======
const items = z.array(z.object({
  productId: z.string().regex(/^[0-9a-f]{24}$/i),
  quantity: z.number().int().min(1).max(maxCartQuantity),
})).min(1).max(maxCartLines);

export const checkoutInput = z.object({
  items,
  customerName: z.string().trim().min(1),
  phoneNumber,
  deliveryAddress: z.string().trim().min(1),
  deliveryZone,
  paymentMethod,
  senderPhone: phoneNumber.optional(),
  transactionId: z.string().trim().min(1).optional(),
}).refine((input) => input.paymentMethod === "cod" || Boolean(input.senderPhone && input.transactionId));

export const checkoutOptions = z.object({
  deliveryCharges: z.object({
    inside_dhaka: z.number().nonnegative(),
    outside_dhaka: z.number().nonnegative(),
    currency: z.literal("BDT"),
  }),
  paymentMethods: z.array(z.discriminatedUnion("method", [
    z.object({ method: z.literal("cod"), number: z.null() }),
    z.object({ method: mobilePaymentMethods, number: z.string().trim().min(1) }),
  ])).refine((methods) => methods.some(({ method }) => method === "cod")),
});

export const checkoutReceipt = z.object({
  _id: z.string().min(1),
  totalPrice: z.number().nonnegative(),
});

export type CheckoutInput = z.infer<typeof checkoutInput>;
export type CheckoutOptions = z.infer<typeof checkoutOptions>;
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
export type CheckoutReceipt = z.infer<typeof checkoutReceipt>;
