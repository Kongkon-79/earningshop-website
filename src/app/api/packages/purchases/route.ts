import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { createAuthOptions } from "@/lib/auth";
import { createPackagePurchase, packagePurchaseInput } from "@/lib/backend-packages";

const unknownResult = "রিকোয়েস্টের ফল নিশ্চিত করা যায়নি। আমার পারচেজে স্ট্যাটাস দেখুন।";
const errors: Record<number, string> = {
  400: "প্যাকেজ ও পেমেন্টের তথ্য যাচাই করুন।",
  401: "সেশন শেষ হয়েছে। আবার লগইন করুন।",
  403: "প্যাকেজ কিনতে সক্রিয় ইউজার অ্যাকাউন্ট প্রয়োজন।",
  404: "এই প্যাকেজটি এখন আর উপলভ্য নেই।",
  409: "এই পেমেন্ট পদ্ধতির ট্রানজ্যাকশন আইডি আগে ব্যবহার হয়েছে।",
};

function failure(status: number, message = errors[status] ?? unknownResult) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request: Request) {
  const session = await getServerSession(createAuthOptions());
  if (!session?.user?.accessToken) return failure(401);
  if (session.user.role !== "user") return failure(403);

  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") return failure(415, "পেমেন্ট তথ্যের ফরম্যাট সঠিক নয়।");

  const input = packagePurchaseInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return failure(400);

  const response = await createPackagePurchase(session.user.accessToken, input.data);
  if (!response.ok) return failure(errors[response.status] ? response.status : 502);

  const purchase = response.result.data;
  if (purchase.userId.toLowerCase() !== session.user.id.toLowerCase()
    || purchase.packageId.toLowerCase() !== input.data.packageId.toLowerCase()) return failure(502);

  return NextResponse.json({ success: true }, { status: 201 });
}
