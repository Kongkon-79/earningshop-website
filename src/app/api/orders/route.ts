import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { createAuthOptions } from "@/lib/auth";
import { getDeliveryCharges, getOrderPaymentMethods, getOrderTokenBalance } from "@/lib/backend-orders";
import { getPublicSettings, getWalletBalance } from "@/lib/backend-wallet";
import { orderFailure, orderResponseHeaders, orderSignInMessage, submitCheckout } from "@/lib/checkout-api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const account = new URL(request.url).searchParams.get("account") === "1";
  const user = account ? (await getServerSession(createAuthOptions()))?.user : undefined;
  if (account && !user?.accessToken) return orderFailure(orderSignInMessage, 401);
  if (account && user?.role !== "user") return orderFailure("অর্ডার করতে ইউজার অ্যাকাউন্ট ব্যবহার করুন।", 403);

  const [deliveryCharges, paymentMethods, tokenBalance, wallet, settings] = await Promise.all([
    getDeliveryCharges(),
    getOrderPaymentMethods(),
    user ? getOrderTokenBalance(user.accessToken) : null,
    user ? getWalletBalance(user.accessToken) : null,
    getPublicSettings(),
  ]);
  return NextResponse.json({
    deliveryCharges,
    paymentMethods: paymentMethods ?? [],
    tokenBalance,
    walletBalance: wallet?.ok ? wallet.result.data.tokenBalance ?? null : null,
    serviceChargeRate: settings?.serviceChargeRate ?? null,
    purchaseRewardRate: settings?.purchaseRewardRate ?? null,
  }, { headers: orderResponseHeaders });
}

export async function POST(request: Request) {
  const user = (await getServerSession(createAuthOptions()))?.user;
  if (!user?.accessToken || !user.email) return orderFailure(orderSignInMessage, 401);
  if (user.role !== "user") return orderFailure("অর্ডার করতে ইউজার অ্যাকাউন্ট ব্যবহার করুন।", 403);
  return submitCheckout(request, { email: user.email, accessToken: user.accessToken });
}
