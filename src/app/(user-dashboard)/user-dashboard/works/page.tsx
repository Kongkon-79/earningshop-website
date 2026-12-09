import { getDashboardMembership } from "@/lib/membership";
import MemberLock from "../_components/member-lock";
import WorksContainer from "./_components/works-container";

type PageParam = string | string[] | undefined;

function readPage(value: PageParam) {
  return typeof value === "string" && /^\d{1,6}$/.test(value) ? Math.max(1, Number(value)) : 1;
}

export default async function WorksPage({ searchParams }: { searchParams?: { tasksPage?: PageParam; submissionsPage?: PageParam; submissionStatus?: PageParam } }) {
  const { isMember } = await getDashboardMembership();
  if (!isMember) return <MemberLock feature="টাস্ক" />;

  const status = searchParams?.submissionStatus;
  const submissionFilter = status === "pending" || status === "approved" || status === "rejected" ? status : "all";

  return (
    <WorksContainer
      tasksPage={readPage(searchParams?.tasksPage)}
      submissionsPage={readPage(searchParams?.submissionsPage)}
      submissionFilter={submissionFilter}
      kind="task"
    />
  );
}
