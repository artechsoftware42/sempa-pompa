import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ProductDetailPage from "@/features/product-detail/productDetailPage";
import { PRODUCTS } from "@/features/product-detail/products";

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<{ slug?: string | string[] }>;
}): Promise<Metadata> {
  const query = await searchParams;
  const slug = (Array.isArray(query.slug) ? query.slug[0] : query.slug)?.trim();
  const product = PRODUCTS.find((item) => item.id === slug);
  return {
    title: product ? `${product.name} | SEMPA` : "ARS / ARS-DD Series Multi Stage Pumps | SEMPA",
    description: product ? `${product.name} — ${product.description}` : "Explore the ARS / ARS-DD multi stage pump series and its product views.",
  };
}

export default async function Page({ searchParams }: {
  searchParams: Promise<{ slug?: string | string[] }>;
}) {
  const query = await searchParams;
  const slug = (Array.isArray(query.slug) ? query.slug[0] : query.slug)?.trim();
  if (!slug) redirect("/all-products");
  const product = PRODUCTS.find((item) => item.id === slug);
  return <ProductDetailPage key={slug} product={product} />;
}
