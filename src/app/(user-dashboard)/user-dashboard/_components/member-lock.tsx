import { Lock, Package } from "lucide-react";
import Link from "next/link";

/** Shown to users without an active package (client rule). */
export default function MemberLock({ feature }: { feature: string }) {
  return (
    <section className="mx-auto mt-[var(--dashboard-gutter)] flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-6 text-center text-amber-950">
      <span className="grid size-12 place-items-center rounded-full bg-amber-100"><Lock aria-hidden="true" className="size-6" /></span>
      <h2 className="text-lg font-bold">{feature} শুধু প্যাকেজ সদস্যদের জন্য</h2>
      <p className="text-sm leading-relaxed">প্যাকেজ কিনে পেমেন্ট জমা দিন। অ্যাডমিন অনুমোদন দিলেই আপনি স্থায়ী সদস্য হবেন, তখন কাজ, রিসেলিং ও প্রোডাক্ট টোকেন চালু হবে।</p>
      <Link href="/user-dashboard/packages" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 font-semibold text-white hover:bg-emerald-800">
        <Package aria-hidden="true" className="size-4" /> প্যাকেজ কিনুন
      </Link>
    </section>
  );
}
