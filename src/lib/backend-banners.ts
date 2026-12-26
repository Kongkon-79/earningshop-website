import { z } from "zod";
import { backendApiUrl } from "./backend-url";

const bannerList = z.object({
  success: z.literal(true),
  data: z.array(z.object({
    _id: z.string(),
    image: z.string().nullish(),
    heading: z.string().nullish(),
    description: z.string().nullish(),
  })),
});
export type DashboardBanner = z.infer<typeof bannerList>["data"][number];

/**
 * Admin-managed slider banners (GET /banner is public).
 * placement: "home" = website homepage, "dashboard" = member dashboard
 * (a banner set to "both" comes back for either).
 */
export async function getBanners(limit = 8, placement?: "home" | "dashboard"): Promise<DashboardBanner[]> {
  try {
    const query = new URLSearchParams({ limit: String(limit), sortBy: "createdAt", sortOrder: "desc" });
    if (placement) query.set("placement", placement);
    const response = await fetch(backendApiUrl("/banner", query), { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!response.ok) return [];
    return (bannerList.safeParse(await response.json()).data?.data ?? []).filter((banner) => banner.image);
  } catch {
    return [];
  }
}
