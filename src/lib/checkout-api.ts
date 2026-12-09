import { NextResponse } from "next/server";
import { createBackendOrder } from "./backend-orders";
import { checkoutInput, isMobilePaymentMethod } from "./checkout";

export const orderResponseHeaders = { "Cache-Control": "private, no-store" };
export const orderSignInMessage = "অর্ডার করতে আবার লগইন করুন।";

export function orderFailure(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: orderResponseHeaders });
}

const uncertainOrder = "অর্ডারের ফল নিশ্চিত করা যায়নি। আবার জমা দেওয়ার আগে অর্ডারের অবস্থা যাচাই করুন।";

export async function submitCheckout(request: Request, account?: { email: string; accessToken: string }) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return orderFailure("অর্ডারের তথ্য যাচাই করুন।", 415);
  const payload: unknown = await request.json().catch(() => null);
  const input = checkoutInput.safeParse(account && payload && typeof payload === "object"
    ? { ...payload, email: account.email }
    : payload);
  if (!input.success) {
    const paymentError = input.error.issues.find(({ path }) => path[0] === "senderPhone" || path[0] === "transactionId");
    return orderFailure(paymentError?.message ?? "প্রোডাক্টের পরিমাণ, ইমেইল ও ডেলিভারি তথ্য যাচাই করুন।", 400);
  }
  if (!account && input.data.paymentMethod === "token") return orderFailure("টোকেন দিয়ে কিনতে লগইন করুন।", 403);

  try {
    const order = await createBackendOrder(input.data, account?.accessToken);
    if (order.ok) return NextResponse.json(order.receipt, { status: 201, headers: orderResponseHeaders });

    if (order.status === 401) return orderFailure(orderSignInMessage, 401);
    if (order.status === 403) return orderFailure("এই অ্যাকাউন্ট থেকে অর্ডার করা যাচ্ছে না।", 403);
    if (order.status === 409 && input.data.walletAmount) {
      return orderFailure("পর্যাপ্ত টোকেন ব্যালেন্স নেই অথবা ট্রানজ্যাকশন আইডি আগেই ব্যবহার হয়েছে।", 409);
    }
    if (order.status === 409) {
      return orderFailure(
        input.data.paymentMethod === "token"
          ? "অর্ডারের জন্য পর্যাপ্ত টোকেন নেই।"
          : isMobilePaymentMethod(input.data.paymentMethod)
            ? "এই পেমেন্টের ট্রানজ্যাকশন আইডি আগেই জমা দেওয়া হয়েছে। অর্ডারের অবস্থা যাচাই করুন।"
            : "অর্ডারটি জমা দেওয়া যায়নি। বর্তমান অবস্থা যাচাই করুন।",
        409,
      );
    }
    if (order.status === 503) return orderFailure("ডেলিভারি চার্জ এখন পাওয়া যাচ্ছে না।", 503);
    if (order.status === 400 || order.status === 404) {
      const message = order.message === "Product is not available"
        ? "কার্টের এক বা একাধিক প্রোডাক্ট এখন পাওয়া যাচ্ছে না।"
        : order.message === "Product is not available for token checkout"
          ? "কার্টের সব প্রোডাক্ট টোকেন দিয়ে কেনা যাচ্ছে না।"
          : "প্রোডাক্ট ও ডেলিভারি তথ্য যাচাই করুন।";
      return orderFailure(message, 400);
    }
  } catch {
    return orderFailure(uncertainOrder, 502);
  }
  return orderFailure(uncertainOrder, 502);
}
