import type { Metadata } from "next";
import { redirect } from "next/navigation";
import NewsDetailPage from "@/features/news-detail/newsDetailPage";

export const metadata: Metadata = {
  title: "News | Sempa",
  description: "Sempa Pompa and LS Fire collaborate on NFPA 20-compliant fire protection solutions in Brazil.",
};

export default async function Page({ searchParams }: {
  searchParams: Promise<{ slug?: string | string[] }>;
}) {
  const query = await searchParams;
  const slug = (Array.isArray(query.slug) ? query.slug[0] : query.slug)?.trim();
  if (!slug) redirect("/news");
  return <NewsDetailPage key={slug} article={slug} />;
}
