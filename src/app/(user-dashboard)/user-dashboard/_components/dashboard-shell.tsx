"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import UserDashboardHeader from "./user-dash-header";
import UserDashboardSidebar from "./user-dash-sidebar";

type DashboardShellProps = {
  fullName: string;
<<<<<<< HEAD
  balanceAmount: ReactNode;
=======
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
  profileAvatar: ReactNode;
  initiallyCollapsed: boolean;
  sidebarCookieName: string;
  children: ReactNode;
};

<<<<<<< HEAD
export default function DashboardShell({ fullName, balanceAmount, profileAvatar, initiallyCollapsed, sidebarCookieName, children }: DashboardShellProps) {
=======
export default function DashboardShell({ fullName, profileAvatar, initiallyCollapsed, sidebarCookieName, children }: DashboardShellProps) {
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
  const [collapsed, setCollapsed] = useState(initiallyCollapsed);

  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${sidebarCookieName}=${next ? "collapsed" : "expanded"}; Path=/user-dashboard; Max-Age=31536000; SameSite=Lax${secure}`;
  }

  return (
    <div
      lang="bn"
      className={cn(
        "grid min-h-dvh bg-[#f4f7f2] font-sans text-slate-900 [--dashboard-gutter:0.75rem] sm:[--dashboard-gutter:1rem] lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)] lg:[--dashboard-gutter:1.25rem]",
        collapsed ? "lg:[--sidebar-width:4.5rem]" : "lg:[--sidebar-width:14rem] xl:[--sidebar-width:16rem]",
      )}
    >
      <a href="#dashboard-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-40 focus:rounded-lg focus:bg-white focus:p-3 focus:outline-teal-700">
        মূল কনটেন্টে যান
      </a>
      <aside id="desktop-dashboard-sidebar" className="sticky top-0 hidden h-dvh overflow-hidden border-r border-slate-200 bg-white lg:block">
        <UserDashboardSidebar balanceAmount={balanceAmount} collapsed={collapsed} />
      </aside>
      <div className="min-w-0">
<<<<<<< HEAD
        <UserDashboardHeader fullName={fullName} balanceAmount={balanceAmount} profileAvatar={profileAvatar} sidebarCollapsed={collapsed} onToggleSidebar={toggleSidebar} />
=======
        <UserDashboardHeader fullName={fullName} profileAvatar={profileAvatar} sidebarCollapsed={collapsed} onToggleSidebar={toggleSidebar} />
>>>>>>> 50225df9bd1b74a8d363ecfbef435d158435cbe5
        <main id="dashboard-content" tabIndex={-1} className="scroll-mt-32 px-[var(--dashboard-gutter)] pb-6 focus:outline-none lg:pb-10">
          {children}
        </main>
      </div>
    </div>
  );
}
