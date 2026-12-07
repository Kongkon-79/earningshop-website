import { z } from "zod";
import { backendApiUrl } from "./backend-url";
import { normalizeCheckoutPhone } from "./checkout";

export const packagesPerPage = 6;
const objectId = z.string().regex(/^[0-9a-f]{24}$/i);
export const packagePaymentMethods = z.enum(["bkash", "nagad", "rocket", "cod"]);
export type PackagePaymentMethod = z.infer<typeof packagePaymentMethods>;

export const packagePurchaseInput = z.object({
  packageId: objectId,
  paymentMethod: packagePaymentMethods,
  senderPhone: z.string().transform(normalizeCheckoutPhone).optional(),
  transactionId: z.string().trim().optional(),
  note: z.string().trim().max(500).optional(),
}).superRefine((purchase, context) => {
  if (purchase.paymentMethod === "cod") return;
  if (!purchase.senderPhone) {
    context.addIssue({ code: "custom", path: ["senderPhone"], message: "প্রেরকের নম্বর দিন।" });
  }
  if (!purchase.transactionId) {
    context.addIssue({ code: "custom", path: ["transactionId"], message: "ট্রানজ্যাকশন আইডি দিন।" });
  }
});

const availablePackage = z.object({
  _id: objectId,
  name: z.string().trim().min(1),
  description: z.string().nullish(),
  price: z.number().positive(),
  generationCount: z.number().int().min(0).max(5),
  perGeneration: z.number().nonnegative(),
  status: z.literal("active"),
});
const packagePurchase = z.object({
  _id: objectId,
  packageName: z.string(),
  amount: z.number().positive(),
  paymentMethod: packagePaymentMethods,
  senderPhone: z.string().nullish(),
  transactionId: z.string().nullish(),
  note: z.string().nullish(),
  status: z.enum(["pending", "active", "rejected"]),
  createdAt: z.string().nullish(),
  rejectionNote: z.string().nullish(),
});
const packageList = z.object({
  success: z.literal(true),
  data: z.array(availablePackage),
  meta: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    count: z.number().int().nonnegative(),
  }),
});
const purchaseList = z.object({ success: z.literal(true), data: z.array(packagePurchase) });
const purchaseResult = z.object({
  success: z.literal(true),
  data: packagePurchase.extend({ packageId: objectId, userId: objectId }),
});

export type PackagePurchase = z.infer<typeof packagePurchase>;

async function packageRequest<T>(
  accessToken: string,
  path: string,
  schema: z.ZodType<T>,
  options?: { query?: URLSearchParams; purchase?: z.output<typeof packagePurchaseInput> },
) {
  const purchase = options?.purchase;
  try {
    const response = await fetch(backendApiUrl(path, options?.query), {
      method: purchase ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(purchase ? { "Content-Type": "application/json" } : {}),
      },
      body: purchase ? JSON.stringify(purchase) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(purchase ? 15000 : 8000),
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

export function getAvailablePackages(accessToken: string, page: number) {
  const query = new URLSearchParams({ page: String(page), limit: String(packagesPerPage) });
  return packageRequest(accessToken, "/package/available", packageList, { query });
}

export function getMyPackagePurchases(accessToken: string) {
  return packageRequest(accessToken, "/package/purchases/me", purchaseList);
}

export function createPackagePurchase(accessToken: string, purchase: z.output<typeof packagePurchaseInput>) {
  return packageRequest(accessToken, "/package/purchases", purchaseResult, { purchase });
}
