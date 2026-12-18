import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { createAuthOptions } from "@/lib/auth";
import { getDeliveryCharges, getOrderPaymentMethods } from "@/lib/backend-orders";
import { getPublicSettings, getWalletBalance } from "@/lib/backend-wallet";
import { orderFailure, orderResponseHeaders, orderSignInMessage, submitCheckout } from "@/lib/checkout-api";
import { getDashboardMembership } from "@/lib/membership";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const account = new URL(request.url).searchParams.get("account") === "1";
  const user = account ? (await getServerSession(createAuthOptions()))?.user : undefined;
  if (account && !user?.accessToken) return orderFailure(orderSignInMessage, 401);
  if (account && user?.role !== "user") return orderFailure("অর্ডার করতে ইউজার অ্যাকাউন্ট ব্যবহার করুন।", 403);

  const [deliveryCharges, paymentMethods, membership, settings] = await Promise.all([
    getDeliveryCharges(),
    getOrderPaymentMethods(),
    user ? getDashboardMembership() : null,
    getPublicSettings(),
  ]);
  const isMember = Boolean(membership?.isMember);
  const wallet = user && isMember ? await getWalletBalance(user.accessToken) : null;
  const tokenWallet = isMember && wallet?.ok ? wallet.result.data.tokenBalance ?? null : null;
  return NextResponse.json({
    deliveryCharges,
    paymentMethods: paymentMethods ?? [],
    isMember,
    tokenBalance: tokenWallet,
    walletBalance: tokenWallet,
    serviceChargeRate: settings?.serviceChargeRate ?? null,
    purchaseRewardRate: isMember ? (settings?.purchaseRewardRate ?? null) : null,
  }, { headers: orderResponseHeaders });
}

export async function POST(request: Request) {
  const user = (await getServerSession(createAuthOptions()))?.user;
  if (!user?.accessToken || !user.email) return orderFailure(orderSignInMessage, 401);
  if (user.role !== "user") return orderFailure("অর্ডার করতে ইউজার অ্যাকাউন্ট ব্যবহার করুন।", 403);
  return submitCheckout(request, { email: user.email, accessToken: user.accessToken });
}
