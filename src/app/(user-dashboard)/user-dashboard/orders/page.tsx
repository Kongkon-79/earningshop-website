import { ArrowRight, Coins } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getWalletBalance } from "@/lib/backend-wallet";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { getDashboardMembership } from "@/lib/membership";
import { formatProductPrice, formatTokens } from "@/lib/product-catalog";
import { cn } from "@/lib/utils";
import { getMyOrders, ordersPerPage, readOrderFilter, type OrderFilter } from "./_components/order-data";
import { OrderBadge, OrdersNotice, linkClass, orderDate, orderStatusLabels } from "./_components/order-ui";

const route = "/user-dashboard/orders";
const filters = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled"] as const;

function listHref(filter: OrderFilter, page = 1) {
  const query = new URLSearchParams();
  if (filter !== "all") query.set("status", filter);
  if (page > 1) query.set("page", String(page));
  return query.size ? route + "?" + query.toString() : route;
}

export default async function OrdersPage({ searchParams }: { searchParams?: { status?: string; page?: string } }) {
  const user = await getDashboardUser();
  const filter = readOrderFilter(searchParams?.status);
  const rawPage = searchParams?.page;
  const page = typeof rawPage === "string" && /^\d{1,6}$/.test(rawPage) ? Math.max(Number(rawPage), 1) : 1;
  const [orders, membership] = user.role === "user" ? await Promise.all([
    getMyOrders(user.accessToken, page, filter),
    getDashboardMembership(),
  ]) : [{ ok: false as const, status: 403 }, { isMember: false, isSubAdmin: false }];
  const walletResult = user.role === "user" && membership.isMember ? await getWalletBalance(user.accessToken) : null;
  const balance = walletResult?.ok ? walletResult.result.data.tokenBalance ?? 0 : null;
  const lastPage = orders.ok ? Math.max(1, Math.ceil(orders.result.meta.total / ordersPerPage)) : 1;
  if (orders.ok && page > lastPage) redirect(listHref(filter, lastPage));

  return (
    <section aria-label="আমার অর্ডার" className="space-y-4 pt-[var(--dashboard-gutter)]">
      {membership.isMember && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-100 bg-teal-50 p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-white text-teal-800"><Coins aria-hidden="true" className="size-5" /></span>
            <div>
              <p className="text-sm text-teal-900">শপিং টোকেন ব্যালেন্স</p>
              <p className="font-bold text-teal-950">{balance === null ? "পাওয়া যায়নি" : formatProductPrice(balance)}</p>
            </div>
          </div>
          <Link href="/user-dashboard/products" className={linkClass}>প্রোডাক্ট দেখুন <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
      )}

      <nav aria-label="অর্ডারের স্ট্যাটাস" className="flex flex-wrap gap-2">
        {filters.map((status) => (
          <Link key={status} href={listHref(status)} prefetch={false} aria-current={status === filter ? "page" : undefined} className={cn(linkClass, status === filter && "border-teal-900 bg-teal-900 text-white hover:bg-teal-800")}>
            {status === "all" ? "সব অর্ডার" : orderStatusLabels[status]}
          </Link>
        ))}
      </nav>

      {orders.ok && orders.result.data.length ? (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {orders.result.data.map((order) => (
            <li key={order._id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
              <div className="min-w-0 flex-1 basis-48 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="min-w-0 break-words font-bold text-slate-900">{order.items[0]?.name ?? "অর্ডার"}</h2>
                  <OrderBadge status={order.orderStatus} />
                </div>
                <p className="break-all text-sm text-slate-600">অর্ডার <bdi>#{order._id}</bdi></p>
                {orderDate(order.createdAt) && <time dateTime={order.createdAt ?? undefined} className="text-sm text-slate-600">{orderDate(order.createdAt)}</time>}
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="font-semibold text-teal-900">
                  {order.paymentMethod === "token"
                    ? order.tokensSpent > 0
                      ? formatTokens(order.tokensSpent)
                      : `টোকেনে পরিশোধ ${formatProductPrice(order.walletCredit || order.totalPrice)}`
                    : formatProductPrice(order.totalPrice)}
                </span>
                <Link href={`${route}/${order._id}`} prefetch={false} className={linkClass}>বিস্তারিত দেখুন</Link>
              </div>
            </li>
          ))}
        </ul>
      ) : <OrdersNotice status={orders.ok ? undefined : orders.status} retryHref={listHref(filter, page)} />}

      {lastPage > 1 && (
        <nav aria-label="অর্ডারের পেজ" className="flex flex-wrap items-center justify-center gap-3">
          {page > 1 && <Link href={listHref(filter, page - 1)} prefetch={false} className={linkClass}>আগের পেজ</Link>}
          <span aria-current="page" className="text-sm text-slate-600">{page.toLocaleString("bn-BD")} / {lastPage.toLocaleString("bn-BD")}</span>
          {page < lastPage && <Link href={listHref(filter, page + 1)} prefetch={false} className={linkClass}>পরের পেজ</Link>}
        </nav>
      )}
    </section>
  );
}
