import { ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness, ClipboardList } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { cn } from "@/lib/utils";
import DashboardListState from "../../_components/dashboard-list-state";
import { rewardBalanceHref } from "../../_components/dashboard-links";
import PermanentWorkWithdrawForm from "./permanent-work-withdraw-form";
import WorkCard from "./work-card";
import WorkResubmit from "./work-resubmit";
import { getAvailableWorks, getWorkSubmissions, worksPerPage, type SubmissionFilter, type WorkKind, type WorkSubmission } from "./work-data";
import { formatWorkDate, formatWorkReward } from "./work-format";

const submissionStatus = {
  pending: { label: "যাচাইয়ের অপেক্ষায়", color: "bg-amber-50 text-amber-900" },
  approved: { label: "অনুমোদিত", color: "bg-emerald-50 text-emerald-900" },
  rejected: { label: "প্রত্যাখ্যাত", color: "bg-red-50 text-red-800" },
} satisfies Record<WorkSubmission["status"], { label: string; color: string }>;

const filters = [
  ["all", "সব জমা"],
  ["pending", "অপেক্ষমাণ"],
  ["approved", "অনুমোদিত"],
  ["rejected", "প্রত্যাখ্যাত"],
] as const;

const numberFormatter = new Intl.NumberFormat("bn-BD");
const pageLinkClass = "inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-emerald-800 hover:border-emerald-400 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";

function worksHref(base: string, tasksPage: number, submissionsPage: number, filter: SubmissionFilter, anchor = "") {
  const params = new URLSearchParams();
  if (tasksPage > 1) params.set("tasksPage", String(tasksPage));
  if (submissionsPage > 1) params.set("submissionsPage", String(submissionsPage));
  if (filter !== "all") params.set("submissionStatus", filter);
  const query = params.toString();
  return `${base}${query ? `?${query}` : ""}${anchor}`;
}

function Pagination({ label, page, total, href }: {
  label: string;
  page: number;
  total: number;
  href: (page: number) => string;
}) {
  if (total <= 1) return null;

  return (
    <nav aria-label={label} className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
      {page > 1 && (
        <Link href={href(page - 1)} prefetch={false} className={pageLinkClass}>
          <ArrowLeft aria-hidden="true" className="size-4" /> আগের পেজ
        </Link>
      )}
      <span className="text-sm text-slate-600">পেজ {numberFormatter.format(page)} / {numberFormatter.format(total)}</span>
      {page < total && (
        <Link href={href(page + 1)} prefetch={false} className={pageLinkClass}>
          পরের পেজ <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </nav>
  );
}

export default async function WorksContainer({ tasksPage = 1, submissionsPage = 1, submissionFilter = "all", kind = "task" }: {
  kind?: WorkKind;
  tasksPage?: number;
  submissionsPage?: number;
  submissionFilter?: SubmissionFilter;
} = {}) {
  const base = kind === "work" ? "/user-dashboard/permanent-works" : "/user-dashboard/works";
  const noun = kind === "work" ? "কাজ" : "টাস্ক";
  const { accessToken } = await getDashboardUser();
  const [works, submissions] = await Promise.all([
    getAvailableWorks(accessToken, tasksPage, kind),
    getWorkSubmissions(accessToken, submissionsPage, submissionFilter, kind),
  ]);

  const workPageCount = Math.max(1, Math.ceil((works?.total ?? 0) / worksPerPage));
  const submissionPageCount = Math.max(1, Math.ceil((submissions?.total ?? 0) / worksPerPage));
  if ((works && tasksPage > workPageCount) || (submissions && submissionsPage > submissionPageCount)) {
    redirect(worksHref(base, works ? Math.min(tasksPage, workPageCount) : tasksPage, submissions ? Math.min(submissionsPage, submissionPageCount) : submissionsPage, submissionFilter));
  }

  return (
    <div className="space-y-6 pt-[var(--dashboard-gutter)] sm:space-y-8">
      {kind === "work" && works?.items.length ? (
        <PermanentWorkWithdrawForm works={works.items} />
      ) : null}

      <section id="available-works" aria-labelledby="available-works-title" className="scroll-mt-32">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="available-works-title" className="font-bold text-slate-900 sm:text-lg">সক্রিয় {noun}</h2>
          <div className="flex flex-wrap gap-2">
            {kind === "work" && (
              <Link href="/user-dashboard/other-work" className={pageLinkClass}>
                অন্যান্য কাজের স্ক্রিনশট জমা <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
            <a href="#my-submissions" className={pageLinkClass}>আমার জমা দেখুন <ArrowRight aria-hidden="true" className="size-4" /></a>
          </div>
        </div>
        {works?.items.length ? (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {works.items.map((work) => (
              <li key={work.id} className="min-w-0"><WorkCard work={work} kind={kind} /></li>
            ))}
          </ul>
        ) : (
          <DashboardListState
            icon={<BriefcaseBusiness className="size-5" />}
            message={works ? `এখন কোনো ${noun} উপলভ্য নেই।` : `${noun}ের তালিকা লোড করা যায়নি।`}
            retry={!works}
          />
        )}
        <Pagination label="কাজের তালিকার পেজ" page={tasksPage} total={workPageCount} href={(page) => worksHref(base, page, submissionsPage, submissionFilter, "#available-works")} />
      </section>

      <section id="my-submissions" aria-labelledby="my-submissions-title" className="scroll-mt-32">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="my-submissions-title" className="font-bold leading-snug text-slate-900 sm:text-lg">আমার জমা</h2>
          <Link href={rewardBalanceHref} className={pageLinkClass}>রিওয়ার্ড ব্যালেন্স <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
        <nav aria-label="আমার জমার স্ট্যাটাস" className="mb-3 flex flex-wrap gap-2">
          {filters.map(([status, label]) => (
            <Link
              key={status}
              href={worksHref(base, tasksPage, 1, status, "#my-submissions")}
              aria-current={status === submissionFilter ? "page" : undefined}
              prefetch={false}
              className={cn(pageLinkClass, status === submissionFilter && "border-emerald-800 bg-emerald-800 text-white hover:bg-emerald-900")}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
          {submissions?.items.length ? (
            <ul className="divide-y divide-slate-200">
              {submissions.items.map((submission) => {
                const status = submissionStatus[submission.status];
                const date = formatWorkDate(submission.createdAt);
                const reviewed = formatWorkDate(submission.reviewedAt);
                return (
                  <li key={submission.id} className="flex flex-col gap-1.5 px-1 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 [overflow-wrap:anywhere]">{submission.taskTitle}</h3>
                      {(date || reviewed) && (
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-relaxed text-slate-600">
                          {date && <time dateTime={submission.createdAt}>জমা {date}</time>}
                          {reviewed && <time dateTime={submission.reviewedAt}>যাচাই {reviewed}</time>}
                        </div>
                      )}
                      {submission.note && (
                        <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 px-2.5 py-1.5 text-sm text-slate-700 [overflow-wrap:anywhere]">
                          <strong>{submission.status === "rejected" ? "প্রত্যাখ্যানের কারণ" : "অ্যাডমিনের মন্তব্য"}</strong>{" "}{submission.note}
                        </p>
                      )}
                      {submission.imageUrl && (
                        <a href={submission.imageUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-emerald-800 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700">
                          স্ক্রিনশট দেখুন <ArrowUpRight aria-hidden="true" className="size-3.5" />
                        </a>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs font-semibold">
                      {(submission.kind === "work" || kind === "work") ? (
                        <>
                          {submission.status === "approved" && (submission.approvedAmount ?? submission.reward) != null && (
                            <span className="text-emerald-800">
                              অন্যান্য ব্যালেন্সে যোগ +{formatWorkReward(submission.approvedAmount ?? submission.reward ?? 0)}
                            </span>
                          )}
                        </>
                      ) : submission.reward != null && submission.status !== "rejected" ? (
                        <span className="text-slate-700">
                          {submission.status === "approved" ? "প্রাপ্ত রিওয়ার্ড " : "নির্ধারিত রিওয়ার্ড "}{formatWorkReward(submission.reward)}
                        </span>
                      ) : null}
                      <span className={`rounded-full px-2.5 py-1 ${status.color}`}>{status.label}</span>
                      {submission.status === "rejected" && (
                        <WorkResubmit
                          id={submission.id}
                          taskTitle={submission.taskTitle}
                          kind={submission.kind ?? kind}
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <DashboardListState
              icon={<ClipboardList className="size-5" />}
              message={submissions
                ? submissionFilter === "all" ? "এখনও কিছু জমা দেননি।" : "এই স্ট্যাটাসে কোনো জমা নেই।"
                : "জমা দেওয়া কাজের তালিকা লোড করা যায়নি।"}
              retry={!submissions}
            />
          )}
        </div>
        <Pagination label="জমা দেওয়া কাজের পেজ" page={submissionsPage} total={submissionPageCount} href={(page) => worksHref(base, tasksPage, page, submissionFilter, "#my-submissions")} />
      </section>
    </div>
  );
}
