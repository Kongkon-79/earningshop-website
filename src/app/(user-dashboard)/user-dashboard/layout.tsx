import { cookies, headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { Suspense, type ReactNode } from "react";
import { CartButton } from "@/app/(website)/_components/cart";
import ProfileAvatar from "@/components/ui/profile-avatar";
import { createAuthOptions } from "@/lib/auth";
import { getDashboardProfile, getDashboardUser } from "@/lib/dashboard-auth";
import { getDashboardMembership } from "@/lib/membership";
import DashboardShell from "./_components/dashboard-shell";
import DashboardTokenBalance from "./_components/dashboard-token-balance";

const sidebarCookieName = "dashboard-sidebar";

async function DashboardProfileAvatar() {
  const profile = await getDashboardProfile().catch(() => null);
  return <ProfileAvatar src={profile?.profilePicture} className="size-9 sm:size-10" />;
}

export default async function UserDashboardLayout({ children }: { children: ReactNode }) {
  const [session, requestHeaders] = await Promise.all([
    getServerSession(createAuthOptions()),
    headers(),
  ]);

  if (!session?.user?.accessToken && requestHeaders.get("x-earningshop-guest-catalog") === "true") {
    return (
      <div className="min-h-dvh bg-[#f8f7f2] font-sans text-slate-900">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center justify-between gap-3">
            <Link href="/" aria-label="Earningshop Limited — হোম" className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
              <Image src="/assets/images/logo.png" alt="Earningshop Limited" width={715} height={349} priority className="h-auto w-28 sm:w-36" />
            </Link>
            <div className="flex items-center gap-2 sm:gap-3">
              <CartButton />
              <Link href="/login?callbackUrl=%2Fuser-dashboard%2Fproducts" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-teal-900 px-4 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
                লগইন
              </Link>
            </div>
            <div className="basis-full border-t border-slate-100 pt-2 sm:basis-auto sm:border-0 sm:pt-0">
              <h1 className="text-lg font-bold leading-snug sm:text-xl">প্রোডাক্ট ক্যাটালগ</h1>
              <p className="text-sm text-slate-600">অ্যাকাউন্ট ছাড়াই পণ্য বেছে অর্ডার করতে পারবেন।</p>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-screen-2xl px-4 py-4 sm:px-6 sm:py-6">{children}</main>
      </div>
    );
  }

  const user = await getDashboardUser();
  const membership = await getDashboardMembership();

  return (
    <DashboardShell
      fullName={user.fullName}
      membership={membership}
      balanceAmount={<DashboardTokenBalance />}
      profileAvatar={
        <Suspense fallback={<ProfileAvatar className="size-9 sm:size-10" />}>
          <DashboardProfileAvatar />
        </Suspense>
      }
      initiallyCollapsed={cookies().get(sidebarCookieName)?.value === "collapsed"}
      sidebarCookieName={sidebarCookieName}
    >
      {children}
    </DashboardShell>
  );
}
