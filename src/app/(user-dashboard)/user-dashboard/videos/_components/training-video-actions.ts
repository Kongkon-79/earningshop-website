"use server";

import { getDashboardUser } from "@/lib/dashboard-auth";
import { getTrainingVideo, type TrainingVideo } from "./training-videos";

export async function loadTrainingVideo(id: string): Promise<
  { success: true; video: TrainingVideo } | { success: false; message: string; retry: boolean }
> {
  await getDashboardUser();
  if (typeof id !== "string" || !/^[0-9a-f]{24}$/i.test(id)) {
    return { success: false, message: "ভিডিওটি পাওয়া যায়নি।", retry: false };
  }

  const result = await getTrainingVideo(id);
  if (result.ok) return { success: true, video: result.video };
  if (result.status === 404) return { success: false, message: "ভিডিওটি এখন উপলভ্য নেই।", retry: false };
  return { success: false, message: "ভিডিও লোড করা যায়নি।", retry: true };
}
