import { ArrowRight, Check, Info, Package, RefreshCw } from "lucide-react";
import Link from "next/link";
import { getPublicPackages } from "@/lib/backend-public-packages";
import { Reveal } from "./website-motion";

const number = new Intl.NumberFormat("bn-BD");

function taka(amount: number) {
  return "৳" + number.format(amount);
}

export default async function Packages() {
  const result = await getPublicPackages();

  return (
    <section
      id="packages"
      lang="bn"
      aria-labelledby="packages-title"
      className="scroll-mt-24 border-y border-slate-200 bg-slate-50 font-sans text-slate-900"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <Reveal as="header" className="max-w-3xl">
          <p className="text-sm font-semibold text-teal-800">প্যাকেজ</p>
          <h2 id="packages-title" className="mt-2 text-balance text-2xl font-bold leading-snug sm:text-3xl lg:text-4xl">
            আপনার জন্য উপযুক্ত প্যাকেজ বেছে নিন
          </h2>
          <p className="mt-3 leading-relaxed text-slate-700">
            প্যাকেজের মূল্য ও জেনারেশন কমিশন দেখুন। পেমেন্ট যাচাই হয়ে প্যাকেজ সক্রিয় হলে কমিশন স্বয়ংক্রিয়ভাবে বণ্টন হয়।
          </p>
        </Reveal>

        {!result.ok ? (
          <div role="status" className="mt-6 flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center">
            <span className="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-800">
              <RefreshCw aria-hidden="true" className="size-5" />
            </span>
            <p className="font-semibold text-slate-900">প্যাকেজ লোড করা যায়নি</p>
            <p className="text-sm text-slate-600">কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
          </div>
        ) : result.packages.length === 0 ? (
          <div role="status" className="mt-6 flex min-h-44 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center">
            <span className="grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-500">
              <Package aria-hidden="true" className="size-5" />
            </span>
            <p className="font-semibold text-slate-900">এখন কোনো প্যাকেজ উপলভ্য নেই</p>
            <p className="text-sm text-slate-600">নতুন প্যাকেজ যোগ হলে এখানে দেখা যাবে।</p>
          </div>
        ) : (
          <ul className={`mt-6 grid gap-4 sm:grid-cols-2 lg:gap-5 ${result.packages.length >= 3 ? "lg:grid-cols-3" : "mx-auto max-w-4xl"}`}>
            {result.packages.map((item, index) => {
              const features = (item.description ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
              return (
              <Reveal as="li" key={item._id} delay={(index % 3) * 0.04} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold leading-snug [overflow-wrap:anywhere]">{item.name}</h3>
                    <p className="mt-2 text-3xl font-bold tabular-nums text-emerald-800">{taka(item.price)}</p>
                  </div>
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-900">
                    <Package aria-hidden="true" className="size-5" />
                  </span>
                </div>

                <div className="mt-4 flex-1 border-t border-slate-100 pt-4">
                  {features.length > 0 && (
                    <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
                      {features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start gap-2 [overflow-wrap:anywhere]">
                          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <dl className="mt-4 space-y-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <dt className="text-slate-600">জেনারেশন</dt>
                    <dd className="font-semibold tabular-nums text-slate-900">{number.format(item.generationCount)}টি</dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <dt className="text-slate-600">প্রতি জেনারেশনে</dt>
                    <dd className="font-semibold tabular-nums text-slate-900">{taka(item.perGeneration)}</dd>
                  </div>
                </dl>
                <Link href="/user-dashboard/packages" className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-teal-900 px-4 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
                  প্যাকেজ কিনুন <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Reveal>
              );
            })}
          </ul>
        )}

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber-800" />
          <p>প্যাকেজ কিনতে অ্যাকাউন্টে লগইন করুন। পেমেন্ট অ্যাডমিন যাচাই করার পর প্যাকেজ সক্রিয় হবে এবং কমিশন বণ্টন হবে।</p>
        </div>
      </div>
    </section>
  );
}
