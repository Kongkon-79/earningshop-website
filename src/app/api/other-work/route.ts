import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { createAuthOptions } from "@/lib/auth";
import { backendApiUrl } from "@/lib/backend-url";
import { taskProofMaxBytes, taskProofTypes } from "@/lib/task-proof";

const textFields = ["workName", "claimedAmount", "note"] as const;

function failure(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}

/** Proxies an other-work income submission (screenshot) to the API. */
export async function POST(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return failure("এই অনুরোধটি গ্রহণ করা হয়নি।", 403);

  const session = await getServerSession(createAuthOptions());
  const accessToken = session?.user?.accessToken;
  if (!accessToken) return failure("সেশন শেষ হয়েছে। আবার লগইন করুন।", 401);
  if (session.user?.role !== "user") return failure("ইউজার অ্যাকাউন্ট ব্যবহার করুন।", 403);

  if (Number(request.headers.get("content-length")) > taskProofMaxBytes + 64 * 1024) {
    return failure("স্ক্রিনশট সর্বোচ্চ ৪ MB হতে পারে।", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return failure("ফর্মের তথ্য পড়া যায়নি।", 400);
  }

  const screenshot = form.get("screenshot");
  if (!screenshot || typeof screenshot === "string" || screenshot.size === 0) {
    return failure("টাকা তোলার স্ক্রিনশট দিন।", 400);
  }
  if (screenshot.size > taskProofMaxBytes) return failure("স্ক্রিনশট সর্বোচ্চ ৪ MB হতে পারে।", 413);
  if (!taskProofTypes.includes(screenshot.type)) return failure("JPG, PNG বা WEBP ছবি দিন।", 415);

  const workName = form.get("workName");
  if (typeof workName !== "string" || !workName.trim()) return failure("কাজের নাম দিন।", 400);
  const claimed = form.get("claimedAmount");
  if (typeof claimed === "string" && claimed.trim() && !/^\d+(\.\d{1,2})?$/.test(claimed.trim())) {
    return failure("টাকার পরিমাণ সঠিকভাবে লিখুন।", 400);
  }

  const body = new FormData();
  for (const field of textFields) {
    const value = form.get(field);
    if (typeof value === "string" && value.trim()) body.append(field, value.trim());
  }
  body.append("screenshot", screenshot);

  try {
    const response = await fetch(backendApiUrl("/other-work"), {
      method: "POST",
      body,
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
    if (response.status === 401) return failure("সেশন শেষ হয়েছে। আবার লগইন করুন।", 401);
    if (response.status === 403) return failure("এই কাজ শুধু প্যাকেজ সদস্যদের জন্য। আগে প্যাকেজ কিনে অনুমোদন নিন।", 403);
    if (response.status === 400) return failure("তথ্যগুলো যাচাই করুন।", 400);
    if (!response.ok) return failure("জমা দেওয়া যায়নি। আবার চেষ্টা করুন।", 502);
    return NextResponse.json({ success: true, message: "জমা হয়েছে।" }, { status: 201 });
  } catch {
    return failure("জমা দেওয়া যায়নি। আবার চেষ্টা করুন।", 502);
  }
}
