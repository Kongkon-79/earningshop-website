import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { createAuthOptions } from "@/lib/auth";
import { getStorefrontProduct } from "@/lib/backend-products";
import { getDashboardMembership } from "@/lib/membership";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(createAuthOptions());
    const includeTokens = session?.user?.role === "user"
      ? (await getDashboardMembership()).isMember
      : false;
    const product = await getStorefrontProduct(params.id, includeTokens);
    return product
      ? NextResponse.json(product, { headers: { "Cache-Control": "private, no-store" } })
      : NextResponse.json({ success: false }, { status: 404 });
  } catch {
    return NextResponse.json({ success: false }, { status: 502 });
  }
}
