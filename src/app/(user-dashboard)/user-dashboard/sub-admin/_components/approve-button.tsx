"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function ApproveButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function approve() {
    if (busy || !window.confirm("পেমেন্ট যাচাই করেছেন? অ্যাকাউন্টটি সক্রিয় করবেন?")) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/sub-admin/purchases/${id}/approve`, { method: "PATCH" });
      const result: { success?: boolean; message?: string } | null = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        toast.error(result?.message ?? "সক্রিয় করা যায়নি।");
        return;
      }
      toast.success("অ্যাকাউন্ট সক্রিয় হয়েছে।");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button type="button" onClick={approve} disabled={busy} className="min-h-10 rounded-xl bg-emerald-700 px-4 font-semibold text-white hover:bg-emerald-800">
      {busy && <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
      একাউন্ট এক্টিভ করুন
    </Button>
  );
}
