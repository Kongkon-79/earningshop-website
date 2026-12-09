import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { createAuthOptions } from "@/lib/auth";
import { backendApiUrl } from "@/lib/backend-url";

const messages: Record<number, string> = {
  401: "সেশন শেষ হয়েছে। আবার লগইন করুন।",
  403: "শুধু সাব-অ্যাডমিন নিজের ডাউনলাইনের অ্যাকাউন্ট সক্রিয় করতে পারবেন।",
  404: "রিকোয়েস্টটি পাওয়া যায়নি।",
  409: "এই রিকোয়েস্টটি আর পেন্ডিং নেই।",
};

/** Sub-admin activates a pending package of a downline member. */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return NextResponse.json({ success: false }, { status: 403 });

  const session = await getServerSession(createAuthOptions());
  const accessToken = session?.user?.accessToken;
  if (!accessToken) return NextResponse.json({ success: false, message: messages[401] }, { status: 401 });
  if (!/^[a-f0-9]{24}$/i.test(params.id)) return NextResponse.json({ success: false, message: messages[404] }, { status: 404 });

  try {
    const response = await fetch(backendApiUrl(`/package/purchases/${params.id}/sub-admin-approve`), {
      method: "PATCH",
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      const status = messages[response.status] ? response.status : 502;
      return NextResponse.json({ success: false, message: messages[status] ?? "সক্রিয় করা যায়নি।" }, { status });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: "সক্রিয় করা যায়নি।" }, { status: 502 });
  }
}
