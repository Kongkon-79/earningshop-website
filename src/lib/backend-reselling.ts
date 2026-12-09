import { z } from "zod";
import { backendApiUrl } from "./backend-url";

const resellItem = z.object({
  _id: z.string(),
  productCode: z.string(),
  productName: z.string().nullish(),
  screenshotUrl: z.string(),
  quantity: z.number().nullish(),
  customerName: z.string().nullish(),
  customerPhone: z.string().nullish(),
  note: z.string().nullish(),
  status: z.enum(["pending", "approved", "rejected"]),
  rewardAmount: z.number().nullish(),
  adminNote: z.string().nullish(),
  createdAt: z.string().nullish(),
});
const resellList = z.object({
  success: z.literal(true),
  data: z.array(resellItem.passthrough()),
  meta: z.object({ total: z.number(), page: z.number(), limit: z.number() }),
});
export type ResellItem = z.infer<typeof resellItem>;
export const resellPerPage = 10;

export async function getMyResells(accessToken: string, page: number) {
  try {
    const query = new URLSearchParams({ page: String(page), limit: String(resellPerPage) });
    const response = await fetch(backendApiUrl("/reselling/me", query), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    return resellList.safeParse(await response.json()).data ?? null;
  } catch {
    return null;
  }
}

// ---------- Sub-admin ----------
const pendingPurchase = z.object({
  _id: z.string(),
  packageName: z.string(),
  amount: z.number(),
  paymentMethod: z.string(),
  senderPhone: z.string().nullish(),
  transactionId: z.string().nullish(),
  createdAt: z.string().nullish(),
  userId: z.object({
    _id: z.string(),
    fullName: z.string(),
    email: z.string().nullish(),
    phoneNumber: z.string().nullish(),
  }).nullish(),
});
const pendingList = z.object({ success: z.literal(true), data: z.array(pendingPurchase.passthrough()) });
export type SubAdminPurchase = z.infer<typeof pendingPurchase>;

/** Returns null on error, "forbidden" when the user is not a sub-admin. */
export async function getSubAdminPurchases(accessToken: string): Promise<SubAdminPurchase[] | null | "forbidden"> {
  try {
    const response = await fetch(backendApiUrl("/package/purchases/sub-admin"), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 403) return "forbidden";
    if (!response.ok) return null;
    return pendingList.safeParse(await response.json()).data?.data ?? null;
  } catch {
    return null;
  }
}

const subAdminSummary = z.object({
  success: z.literal(true),
  data: z.object({
    totalEarned: z.number(),
    activatedCount: z.number().int().nonnegative(),
    recent: z.array(z.object({
      _id: z.string(),
      amount: z.number(),
      memberName: z.string().nullish(),
      packageName: z.string().nullish(),
      createdAt: z.string().nullish(),
    })),
  }),
});
export type SubAdminSummary = z.infer<typeof subAdminSummary>["data"];

/** Sub-admin bonus total and latest bonuses; null on error or for non-sub-admins. */
export async function getSubAdminSummary(accessToken: string): Promise<SubAdminSummary | null> {
  try {
    const response = await fetch(backendApiUrl("/package/sub-admin/summary"), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    return subAdminSummary.safeParse(await response.json()).data?.data ?? null;
  } catch {
    return null;
  }
}
