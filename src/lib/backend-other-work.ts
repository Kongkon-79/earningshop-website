import { z } from "zod";
import { backendApiUrl } from "./backend-url";

const otherWorkItem = z.object({
  _id: z.string(),
  workName: z.string(),
  claimedAmount: z.number().nullish(),
  screenshotUrl: z.string(),
  note: z.string().nullish(),
  status: z.enum(["pending", "approved", "rejected"]),
  approvedAmount: z.number().nullish(),
  adminNote: z.string().nullish(),
  createdAt: z.string().nullish(),
});
const otherWorkList = z.object({
  success: z.literal(true),
  data: z.array(otherWorkItem.passthrough()),
  meta: z.object({ total: z.number(), page: z.number(), limit: z.number() }),
});
export type OtherWorkItem = z.infer<typeof otherWorkItem>;
export const otherWorkPerPage = 10;

export async function getMyOtherWork(accessToken: string, page: number) {
  try {
    const query = new URLSearchParams({ page: String(page), limit: String(otherWorkPerPage) });
    const response = await fetch(backendApiUrl("/other-work/me", query), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    return otherWorkList.safeParse(await response.json()).data ?? null;
  } catch {
    return null;
  }
}
