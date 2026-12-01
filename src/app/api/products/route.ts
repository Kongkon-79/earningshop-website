import { NextResponse } from "next/server";
import { getStorefrontProducts } from "@/lib/backend-products";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(9 * page)) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
  try {
    return NextResponse.json(await getStorefrontProducts(page));
  } catch {
    return NextResponse.json({ success: false }, { status: 502 });
  }
}
