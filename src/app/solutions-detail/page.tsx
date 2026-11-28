import SolutionDetailsPage from "@/features/solutions-detail/solutions-detailPage";
import { solutions } from "@/features/solutions-detail/solutions";
import { notFound, redirect } from "next/navigation";

export default async function Page({ searchParams }: {
  searchParams: Promise<{ slug?: string | string[] }>;
}) {
  const query = await searchParams;
  const slug = Array.isArray(query.slug) ? query.slug[0] : query.slug;
  if (!slug?.trim()) redirect("/solutions-category");
  const solution = solutions.find((item) => item.slug === slug);
  if (!solution) notFound();
  return <SolutionDetailsPage key={solution.slug} solution={solution} />;
}
