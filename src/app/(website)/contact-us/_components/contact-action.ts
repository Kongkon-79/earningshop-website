"use server";

import { z } from "zod";
import { backendApiUrl } from "@/lib/backend-url";

const contactInput = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  phoneNumber: z.string().trim().max(40),
  message: z.string().trim().min(1).max(2000),
});
const contactResponse = z.object({ success: z.literal(true), data: z.object({ _id: z.string().min(1) }) });

export async function submitContact(form: FormData): Promise<{ success: boolean; message: string }> {
  const fields = contactInput.safeParse(form instanceof FormData ? Object.fromEntries(form) : null);
  if (!fields.success) return { success: false, message: "নাম, ইমেইল এবং বার্তার তথ্য যাচাই করুন।" };

  const { phoneNumber, ...contact } = fields.data;
  const unknown = { success: false, message: "বার্তা পাঠানোর ফল নিশ্চিত করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  try {
    const response = await fetch(backendApiUrl("/contact"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...contact, ...(phoneNumber && { phoneNumber }) }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 400) return { success: false, message: "দেওয়া তথ্য যাচাই করে আবার চেষ্টা করুন।" };
    if (!response.ok || !contactResponse.safeParse(await response.json()).success) return unknown;
    return { success: true, message: "আপনার বার্তা পাঠানো হয়েছে।" };
  } catch {
    return unknown;
  }
}
