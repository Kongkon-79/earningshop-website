import { NextResponse } from "next/server";
import { getStorefrontProduct } from "@/lib/backend-products";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const product = await getStorefrontProduct(params.id);
    return product
      ? NextResponse.json(product)
      : NextResponse.json({ success: false }, { status: 404 });
  } catch {
    return NextResponse.json({ success: false }, { status: 502 });
  }
}
