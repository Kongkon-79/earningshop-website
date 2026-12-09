import { ArrowLeft, ArrowRight, Package } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrderPaymentMethods } from "@/lib/backend-orders";
import { getAvailablePackages, getMyPackagePurchases } from "@/lib/backend-packages";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { formatProductPrice } from "@/lib/product-catalog";
import DashboardListState from "../../_components/dashboard-list-state";
import PackageHistory from "./package-history";
import PackagePurchaseDialog from "./package-purchase-dialog";

const route = "/user-dashboard/packages";
const pageLink = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-teal-900 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

function packagesHref(page: number) {
  return page === 1 ? route : `${route}?page=${page}`;
}

export default async function PackagesContainer({ page }: { page: number }) {
  const user = await getDashboardUser();
  if (user.role !== "user") {
    return (
      <div className="pt-[var(--dashboard-gutter)]">
        <DashboardListState icon={<Package className="size-5" />} message="প্যাকেজ দেখতে ইউজার অ্যাকাউন্টে লগইন করুন।" />
      </div>
    );
  }

  const [catalog, history, paymentOptions] = await Promise.all([
    getAvailablePackages(user.accessToken, page),
    getMyPackagePurchases(user.accessToken),
    getOrderPaymentMethods(),
  ]);
  // Only methods the super admin has set a receiving number for.
  const paymentNumbers = (paymentOptions ?? []).flatMap((option) =>
    option.method === "cod" ? [] : [{ method: option.method, number: option.number }]);
  const pageCount = catalog.ok ? Math.max(1, Math.ceil(catalog.result.meta.count / catalog.result.meta.limit)) : 1;
  if (catalog.ok && page > pageCount) redirect(packagesHref(pageCount));
  const packages = catalog.ok ? catalog.result.data : [];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pt-[var(--dashboard-gutter)] sm:space-y-7">
      <section aria-label="উপলভ্য প্যাকেজ" className="space-y-4">
        {packages.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
            {packages.map((pack) => (
              <li key={pack._id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold leading-snug text-slate-900 [overflow-wrap:anywhere]">{pack.name}</h2>
                    {pack.description && (
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere]">{pack.description}</p>
                    )}
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-800">
                    <Package aria-hidden="true" className="size-5" />
                  </span>
                </div>

                <p className="my-4 text-2xl font-bold tabular-nums text-emerald-800">{formatProductPrice(pack.price)}</p>

                <dl className="mt-auto space-y-2 text-sm text-slate-600">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <dt>জেনারেশন সংখ্যা</dt>
                    <dd className="font-bold tabular-nums text-slate-900">{pack.generationCount.toLocaleString("bn-BD")}</dd>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <dt>প্রতি জেনারেশনের কমিশন হার</dt>
                    <dd className="font-bold tabular-nums text-slate-900">{formatProductPrice(pack.perGeneration)}</dd>
                  </div>
                </dl>

                <PackagePurchaseDialog packageId={pack._id} name={pack.name} price={pack.price} paymentNumbers={paymentNumbers} />
              </li>
            ))}
          </ul>
        ) : (
          <DashboardListState
            icon={<Package className="size-5" />}
            message={catalog.ok ? "এখন কোনো প্যাকেজ উপলভ্য নেই।" : "প্যাকেজের তালিকা লোড করা যায়নি।"}
            retry={!catalog.ok}
          />
        )}

        {pageCount > 1 && (
          <nav aria-label="প্যাকেজের পেজ" className="flex flex-wrap items-center justify-center gap-3">
            {page > 1 && (
              <Link href={packagesHref(page - 1)} prefetch={false} className={pageLink}><ArrowLeft aria-hidden="true" className="size-4" /> আগের পেজ</Link>
            )}
            <span aria-current="page" className="text-sm text-slate-600">{page.toLocaleString("bn-BD")} / {pageCount.toLocaleString("bn-BD")}</span>
            {page < pageCount && (
              <Link href={packagesHref(page + 1)} prefetch={false} className={pageLink}>পরের পেজ <ArrowRight aria-hidden="true" className="size-4" /></Link>
            )}
          </nav>
        )}
      </section>

      <PackageHistory purchases={history.ok ? history.result.data : null} />
    </div>
  );
}
