import type { Metadata } from "next";
import AllProductsPage from "@/features/all-products/allProductsPage";

export const metadata: Metadata = {
  title: "All Products | SEMPA",
  description: "Explore SEMPA pump series and find pumping solutions for your application.",
};

export default async function Page({ searchParams }: {
  searchParams: Promise<{ series?: string | string[]; application?: string | string[] }>;
}) {
  const query = await searchParams;
  const series = (Array.isArray(query.series) ? query.series[0] : query.series)?.trim();
  const application = (Array.isArray(query.application) ? query.application[0] : query.application)?.trim();
  return <AllProductsPage key={JSON.stringify([series, application])} initialSeries={series} initialApplication={application} />;
}
