import { z } from "zod";
import { backendApiUrl } from "./backend-url";

const publicPackageList = z.object({
  success: z.literal(true),
  data: z.array(z.object({
    _id: z.string().regex(/^[0-9a-f]{24}$/i),
    name: z.string().trim().min(1),
    description: z.string().nullish(),
    price: z.number().positive(),
    generationCount: z.number().int().min(0).max(5),
    perGeneration: z.number().nonnegative(),
    status: z.literal("active"),
  })),
});

export async function getPublicPackages() {
  try {
    const query = new URLSearchParams({ page: "1", limit: "6", sortBy: "createdAt", sortOrder: "asc" });
    const response = await fetch(backendApiUrl("/package/public", query), {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { ok: false as const };
    const parsed = publicPackageList.safeParse(await response.json());
    return parsed.success
      ? { ok: true as const, packages: parsed.data.data }
      : { ok: false as const };
  } catch {
    return { ok: false as const };
  }
}
