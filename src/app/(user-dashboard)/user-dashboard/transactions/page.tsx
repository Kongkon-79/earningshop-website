import TransactionsContainer from "./_components/transactions-container";

export default function TransactionsPage({ searchParams }: { searchParams?: { page?: string | string[] } }) {
  const value = searchParams?.page;
  const page = typeof value === "string" && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : 1;
  return <TransactionsContainer page={page} />;
}
