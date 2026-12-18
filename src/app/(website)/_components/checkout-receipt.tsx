"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import type { Ref } from "react";
import { DialogClose, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { isMobilePaymentMethod, paymentMethodLabels, paymentStatusLabels, type CheckoutReceipt } from "@/lib/checkout";
import { formatProductPrice, formatTokens } from "@/lib/product-catalog";

export type OrderReceipt = { order: CheckoutReceipt; account: boolean };

const button = "inline-flex min-h-11 items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";
const primary = button + " bg-teal-900 text-white hover:bg-teal-800";
const secondary = button + " border border-slate-300 bg-white text-slate-800 hover:bg-teal-50";

export default function CheckoutReceiptContent({ receipt, titleRef }: { receipt: OrderReceipt; titleRef?: Ref<HTMLHeadingElement> }) {
  const { order, account } = receipt;
  const mobile = isMobilePaymentMethod(order.paymentMethod);
  const paymentStatus = order.paymentStatus ?? "pending";

  return (
    <>
      <div className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
        <Check aria-hidden="true" className="size-6" />
      </div>
      <DialogTitle ref={titleRef} tabIndex={-1} className="focus:outline-none">অর্ডার জমা হয়েছে</DialogTitle>
      <DialogDescription>
        {mobile && paymentStatus === "pending"
          ? "পেমেন্টের তথ্য জমা হয়েছে। অ্যাডমিন যাচাইয়ের পর অর্ডার নিশ্চিত হবে।"
          : "অর্ডার নম্বরটি সংরক্ষণ করুন। অর্ডার নিশ্চিত হলে ডেলিভারির তথ্য ইমেইলে জানানো হবে।"}
      </DialogDescription>
      <dl className="grid gap-2 rounded-xl bg-teal-50 px-4 py-3 text-sm">
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt>অর্ডার নম্বর</dt>
          <dd className="select-all break-all font-semibold" dir="ltr">{order._id}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt>পেমেন্ট পদ্ধতি</dt>
          <dd className="font-semibold">{paymentMethodLabels[order.paymentMethod]}</dd>
        </div>
        {mobile && (
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt>পেমেন্ট স্ট্যাটাস</dt>
            <dd>{paymentStatusLabels[paymentStatus]}</dd>
          </div>
        )}
        {mobile && order.transactionId && (
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt>ট্রানজ্যাকশন আইডি</dt>
            <dd className="select-all break-all font-semibold"><bdi dir="ltr">{order.transactionId}</bdi></dd>
          </div>
        )}
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt>ডেলিভারি চার্জ</dt>
          <dd>{formatProductPrice(order.deliveryCharge)}</dd>
        </div>
        {order.walletAmountUsed > 0 && (
          <>
            <div className="flex flex-wrap justify-between gap-x-3">
              <dt>টোকেন ব্যালেন্স ব্যবহৃত</dt>
              <dd>{formatProductPrice(order.walletAmountUsed)}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-x-3">
              <dt>অর্ডারে ছাড় (সার্ভিস চার্জ বাদে)</dt>
              <dd>−{formatProductPrice(order.walletCredit)}</dd>
            </div>
          </>
        )}
        <div className="flex flex-wrap justify-between gap-x-3 font-semibold">
          <dt>{order.paymentMethod === "token" && order.tokensSpent > 0 ? "ব্যবহৃত টোকেন" : "নগদ পরিশোধযোগ্য"}</dt>
          <dd>
            {order.paymentMethod === "token" && order.tokensSpent > 0
              ? formatTokens(order.tokensSpent)
              : formatProductPrice(order.totalPrice)}
          </dd>
        </div>
        {order.rewardTokens > 0 && (
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt>ডেলিভারির পর রিওয়ার্ড</dt>
            <dd>{formatTokens(order.rewardTokens)}</dd>
          </div>
        )}
      </dl>
      {account && (
        <DialogClose asChild><Link href={`/user-dashboard/orders/${order._id}`} className={primary}>অর্ডার দেখুন</Link></DialogClose>
      )}
      <DialogClose asChild><button type="button" className={account ? secondary : primary}>বন্ধ করুন</button></DialogClose>
    </>
  );
}
