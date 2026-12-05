import PackagesContainer from "./_components/packages-container";

export default function PackagesPage({ searchParams }: { searchParams?: { page?: string | string[] } }) {
  const rawPage = searchParams?.page;
  const page = typeof rawPage === "string" && /^\d{1,6}$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1;
  return <PackagesContainer page={page} />;
}
