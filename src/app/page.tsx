import { GuestApp } from "@/components/GuestApp";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  return <GuestApp initialCode={params.code ?? ""} />;
}
