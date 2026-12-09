import { Banknote, BriefcaseBusiness, Hammer, CirclePlay, ClipboardList, GitBranch, Inbox, LayoutDashboard, Package, ReceiptText, Repeat2, Settings, Share2, ShieldCheck, ShoppingBag, Trophy } from "lucide-react";

export const settingsHref = "/user-dashboard/settings";
export const referralHref = "/user-dashboard/referral";
export const generationHref = "/user-dashboard/generation";
export const withdrawHref = "/user-dashboard/withdraw";
export const transactionsHref = "/user-dashboard/transactions";
export const rewardBalanceHref = "/user-dashboard#reward-balance";
export const tokenBalanceHref = "/user-dashboard#token-balance";

type DashboardLink = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  title?: string;
  description?: string;
  /** Only members with an active package (client rule). */
  memberOnly?: boolean;
  subAdminOnly?: boolean;
};

export const dashboardLinks: DashboardLink[] = [
  { href: "/user-dashboard", label: "ড্যাশবোর্ড ওভারভিউ", icon: LayoutDashboard },
  {
    href: referralHref,
    label: "রেফারেল",
    icon: Share2,
    description: "রেফারেল লিংক শেয়ার করুন এবং সরাসরি যোগ দেওয়া সদস্যদের দেখুন।",
  },
  {
    href: generationHref,
    label: "জেনারেশন ট্রি",
    icon: GitBranch,
    description: "আপনার পাঁচ জেনারেশনের সদস্য ও তাদের রেফারেল সম্পর্ক দেখুন।",
  },
  {
    href: "/user-dashboard/works",
    memberOnly: true,
    label: "টাস্ক",
    description: "অ্যাডমিনের দেওয়া টাস্ক (নির্দিষ্ট সময়ের মধ্যে) করে স্ক্রিনশট জমা দিন। যাচাইয়ের পর রিওয়ার্ড যোগ হবে।",
    icon: BriefcaseBusiness,
  },
  {
    href: "/user-dashboard/permanent-works",
    memberOnly: true,
    label: "কাজ",
    description: "সবসময় চালু থাকা বাইরের কাজ করে স্ক্রিনশট জমা দিন। যাচাইয়ের পর রিওয়ার্ড যোগ হবে।",
    icon: Hammer,
  },
  {
    href: "/user-dashboard/videos",
    label: "ভিডিও",
    title: "ট্রেনিং ভিডিও",
    description: "কাজ করার নিয়ম ও গাইড ভিডিওগুলো দেখে নিন।",
    icon: CirclePlay,
  },
  {
    href: "/user-dashboard/other-work",
    label: "অন্যান্য কাজ",
    description: "অন্য কাজ থেকে টাকা তোলার স্ক্রিনশট জমা দিন। অ্যাডমিন যাচাই করে ব্যালেন্সে যোগ করবেন।",
    icon: ClipboardList,
    memberOnly: true,
  },
  {
    href: "/user-dashboard/reselling",
    label: "রিসেলিং",
    description: "প্রোডাক্ট কোড ও স্ক্রিনশট দিয়ে সেল জমা দিন। সেল নিশ্চিত হলে রিসেলিং ইনকাম যোগ হবে।",
    icon: Repeat2,
    memberOnly: true,
  },
  {
    href: "/user-dashboard/top-earners",
    label: "টপ ইনকাম",
    description: "সবচেয়ে বেশি ইনকাম করা সদস্যদের তালিকা।",
    icon: Trophy,
  },
  {
    href: "/user-dashboard/packages",
    label: "প্যাকেজ",
    description: "প্যাকেজ বেছে পেমেন্টের তথ্য জমা দিন। অ্যাডমিন যাচাইয়ের পর প্যাকেজ সক্রিয় হবে।",
    icon: Package,
  },
  {
    href: withdrawHref,
    label: "উইথড্র",
    description: "রিকোয়েস্ট পাঠান। অ্যাডমিন ম্যানুয়ালি যাচাই করে পেমেন্ট করবেন।",
    icon: Banknote,
  },
  {
    href: transactionsHref,
    label: "লেনদেন",
    description: "ওয়ালেটের রিওয়ার্ড, কমিশন ও উইথড্রের ইতিহাস দেখুন।",
    icon: ReceiptText,
  },
  {
    href: "/user-dashboard/products",
    label: "প্রোডাক্ট",
    description: "পছন্দের বেবি প্রোডাক্ট বেছে নিন, দাম দেখুন ও কার্টে যোগ করুন।",
    icon: ShoppingBag,
  },
  {
    href: "/user-dashboard/orders",
    label: "আমার অর্ডার",
    description: "অর্ডারের স্ট্যাটাস, ডেলিভারি ও টোকেন ব্যালেন্স দেখুন।",
    icon: Inbox,
  },
  {
    href: "/user-dashboard/sub-admin",
    subAdminOnly: true,
    label: "সাব-অ্যাডমিন",
    description: "ডাউনলাইনের পেন্ডিং একাউন্ট এক্টিভ করুন (শুধু সাব-অ্যাডমিন)।",
    icon: ShieldCheck,
  },
  { href: settingsHref, label: "সেটিংস", icon: Settings },
];

export function visibleDashboardLinks(membership: { isMember: boolean; isSubAdmin: boolean }) {
  return dashboardLinks.filter((link) =>
    (!link.memberOnly || membership.isMember) && (!link.subAdminOnly || membership.isSubAdmin));
}
