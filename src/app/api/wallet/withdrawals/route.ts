import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { createAuthOptions } from "@/lib/auth";
import { requestWithdrawal } from "@/lib/backend-wallet";
import { withdrawalInput } from "@/lib/withdrawals";

const unknownResult = "রিকোয়েস্টের ফল নিশ্চিত করা যায়নি। আমার রিকোয়েস্টে স্ট্যাটাস দেখুন।";
const errors: Record<number, string> = {
  400: "পরিমাণ, মাধ্যম ও অ্যাকাউন্ট নম্বর যাচাই করুন।",
  401: "সেশন শেষ হয়েছে। আবার লগইন করুন।",
  403: "উইথড্র করতে সক্রিয় ইউজার অ্যাকাউন্ট প্রয়োজন।",
  409: "রিকোয়েস্ট পাঠানোর জন্য পর্যাপ্ত ব্যালেন্স নেই।",
};

function failure(status: number, message = errors[status] ?? unknownResult) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request: Request) {
  const session = await getServerSession(createAuthOptions());
  if (!session?.user?.accessToken) return failure(401);
  if (session.user.role !== "user") return failure(403);

  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") return failure(415, "রিকোয়েস্টের ফরম্যাট সঠিক নয়।");

  const input = withdrawalInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return failure(400);

  const response = await requestWithdrawal(session.user.accessToken, input.data);
  if (!response.ok) return failure(errors[response.status] ? response.status : 502);

  const receipt = response.result.data;
  if (receipt.userId.toLowerCase() !== session.user.id.toLowerCase()
    || receipt.amount !== input.data.amount
    || receipt.paymentMethod !== input.data.paymentMethod) return failure(502);

  return NextResponse.json({ success: true }, { status: 201 });
}
