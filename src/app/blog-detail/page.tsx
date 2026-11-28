import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import BlogDetailPage from "@/features/blog-detail/blogDetailPage";

export const metadata: Metadata = {
  title: "Corrosion-Resistant Pump Materials and Applications | Sempa",
  description: "Explore corrosion-resistant pump materials, industrial applications, and methods to extend pump service life.",
};

// Temporary published examples; replace this list with the blog data source later.
const previewSlugs = ["corrosion-preview-1", "corrosion-preview-2", "corrosion-preview-3", "corrosion-preview-4"];

export default async function Page({ searchParams }: {
  searchParams: Promise<{ slug?: string | string[] }>;
}) {
  const query = await searchParams;
  const slug = Array.isArray(query.slug) ? query.slug[0] : query.slug;
  if (!slug?.trim()) redirect("/blog");
  if (!previewSlugs.includes(slug)) notFound();
  return <BlogDetailPage key={slug} slug={slug} />;
}
