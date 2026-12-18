import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { createAuthOptions } from "@/lib/auth";
import { getStorefrontProducts } from "@/lib/backend-products";
import { getDashboardMembership } from "@/lib/membership";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(9 * page)) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
  try {
    const session = await getServerSession(createAuthOptions());
    const includeTokens = session?.user?.role === "user"
      ? (await getDashboardMembership()).isMember
      : false;
    return NextResponse.json(await getStorefrontProducts(page, includeTokens), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json({ success: false }, { status: 502 });
  }
}
