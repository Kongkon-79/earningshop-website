import { cache } from "react";
import { z } from "zod";
import { backendApiUrl } from "./backend-url";
import { getDashboardUser } from "./dashboard-auth";

const profile = z.object({
  success: z.literal(true),
  data: z.object({
    isPermanentMember: z.boolean().optional(),
    isSubAdmin: z.boolean().optional(),
  }),
});

export type Membership = { isMember: boolean; isSubAdmin: boolean };

/**
 * Client rule: only members with an active package get tasks and product
 * tokens; others must not see those features.
 */
export const getDashboardMembership = cache(async (): Promise<Membership> => {
  const user = await getDashboardUser();
  try {
    const response = await fetch(backendApiUrl("/user/profile"), {
      headers: { Authorization: `Bearer ${user.accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return { isMember: false, isSubAdmin: false };
    const data = profile.safeParse(await response.json()).data?.data;
    return { isMember: Boolean(data?.isPermanentMember), isSubAdmin: Boolean(data?.isSubAdmin) };
  } catch {
    return { isMember: false, isSubAdmin: false };
  }
});
