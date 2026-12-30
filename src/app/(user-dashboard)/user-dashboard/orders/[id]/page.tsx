import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { deliveryZones, isMobilePaymentMethod, paymentMethodLabels, paymentStatusLabels } from "@/lib/checkout";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { formatProductPrice, formatTokens } from "@/lib/product-catalog";
import { getMyOrder } from "../_components/order-data";
import { OrderBadge, OrdersNotice, linkClass, orderDate } from "../_components/order-ui";

export default async function OrderPage({ params }: { params: { id: string } }) {
  const user = await getDashboardUser();
  const order = user.role === "user" ? await getMyOrder(user.accessToken, params.id) : { ok: false as const, status: 403 };
  const details = order.ok ? order.result.data : null;
  const card = "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5";

  return (
    <section aria-label="অর্ডারের বিস্তারিত" className="space-y-4 pt-[var(--dashboard-gutter)]">
      <Link href="/user-dashboard/orders" className={linkClass}><ArrowLeft aria-hidden="true" className="size-4" /> আমার অর্ডার</Link>
      {details ? (
        <>
          <div className={card + " flex flex-wrap items-center justify-between gap-3"}>
            <div className="min-w-0">
              <h2 className="break-all text-lg font-bold">অর্ডার <bdi>#{details._id}</bdi></h2>
              <p className="text-sm text-slate-600">{orderDate(details.createdAt)}</p>
            </div>
            <OrderBadge status={details.orderStatus} />
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            <div className={card}>
              <h3 className="mb-2 font-bold">প্রোডাক্ট</h3>
              <ul className="divide-y divide-slate-100">
                {details.items.map((item, index) => (
                  <li key={index} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                    <span className="min-w-0 break-words">{item.name} × {item.quantity.toLocaleString("bn-BD")}</span>
                    <strong>{details.paymentMethod === "token" && item.unitTokenPrice != null ? formatTokens(item.unitTokenPrice * item.quantity) : formatProductPrice(item.unitPrice * item.quantity)}</strong>
                  </li>
                ))}
              </ul>
              <dl className="space-y-1 border-t border-slate-200 pt-3 text-sm">
                {(details.paymentMethod !== "token" || details.deliveryCharge > 0) && (
                  <div className="flex justify-between gap-3"><dt>ডেলিভারি চার্জ</dt><dd>{formatProductPrice(details.deliveryCharge)}</dd></div>
                )}
                {details.walletAmountUsed > 0 && (
                  <>
                    <div className="flex justify-between gap-3"><dt>টোকেন ব্যালেন্স ব্যবহৃত</dt><dd>{formatProductPrice(details.walletAmountUsed)}</dd></div>
                    <div className="flex justify-between gap-3"><dt>অর্ডারে ছাড় (সার্ভিস চার্জ বাদে)</dt><dd>−{formatProductPrice(details.walletCredit)}</dd></div>
                  </>
                )}
                <div className="flex justify-between gap-3 font-bold text-teal-900">
                  <dt>{details.paymentMethod === "token" && details.paymentStatus === "refunded" ? "ফেরত দেওয়া টোকেন" : "অর্ডারের মোট"}</dt>
                  <dd>
                    {details.paymentMethod === "token"
                      ? details.tokensSpent > 0
                        ? formatTokens(details.tokensSpent)
                        : `${formatProductPrice(details.walletCredit || details.totalPrice)} (টোকেনে পরিশোধিত)`
                      : formatProductPrice(details.totalPrice)}
                  </dd>
                </div>
                {details.purchaseReward > 0 && details.orderStatus !== "cancelled" && (
                  <div className="flex justify-between gap-3 text-emerald-800"><dt>প্রাপ্ত শপিং টোকেন</dt><dd>+{formatProductPrice(details.purchaseReward)}</dd></div>
                )}
                {details.rewardTokens > 0 && details.orderStatus !== "cancelled" && <div className="flex justify-between gap-3"><dt>{details.orderStatus === "delivered" ? "প্রাপ্ত রিওয়ার্ড" : "ডেলিভারির পর রিওয়ার্ড"}</dt><dd>{formatTokens(details.rewardTokens)}</dd></div>}
              </dl>
            </div>
            <div className={card}>
              <h3 className="mb-3 font-bold">ডেলিভারি ও পেমেন্ট</h3>
              <div className="space-y-2 break-words text-sm text-slate-700">
                <p className="font-semibold">{details.customerName}</p>
                <p>{details.phoneNumber} · {details.email}</p>
                <p className="whitespace-pre-line">{details.deliveryAddress}</p>
                {details.note && <p className="whitespace-pre-line"><span className="font-semibold">নোট:</span> {details.note}</p>}
                {details.deliveryZone && <p>{deliveryZones[details.deliveryZone]}</p>}
                {orderDate(details.expectedDeliveryDate) && <p>সম্ভাব্য ডেলিভারি {orderDate(details.expectedDeliveryDate)}</p>}
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <p className="font-semibold">{paymentMethodLabels[details.paymentMethod]} · {paymentStatusLabels[details.paymentStatus]}</p>
                  {isMobilePaymentMethod(details.paymentMethod) && (
                    <dl className="grid gap-1.5">
                      {details.senderPhone && (
                        <div className="flex flex-wrap justify-between gap-x-3">
                          <dt>প্রেরকের নম্বর</dt>
                          <dd><bdi dir="ltr">{details.senderPhone}</bdi></dd>
                        </div>
                      )}
                      {details.transactionId && (
                        <div className="flex flex-wrap justify-between gap-x-3">
                          <dt>ট্রানজ্যাকশন আইডি</dt>
                          <dd className="min-w-0 break-all font-semibold"><bdi dir="ltr">{details.transactionId}</bdi></dd>
                        </div>
                      )}
                    </dl>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : <OrdersNotice status={order.ok ? 502 : order.status} retryHref={`/user-dashboard/orders/${params.id}`} />}
    </section>
  );
}
