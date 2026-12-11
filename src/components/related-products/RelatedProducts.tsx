"use client";

import {useRelatedProductImages} from "./RelatedProductsData";
import {RELATED_PRODUCT_IMAGES} from "@/lib/content/related-products";
import type { ReactNode } from "react";
import ShowcaseCarousel, { type ShowcaseCarouselItem } from "@/components/ui/ShowcaseCarousel";

// One shared list: images and their copy stay together when records are reordered.
const relatedProducts: readonly ShowcaseCarouselItem[] = [
  { name: "DPT Series", description: "Inline Centrifugal Pumps", image: "/product-detail/related/pump1.png", alt: "DPT Series pump" },
  { name: "DPT TR Series", description: "Vertical Centrifugal Pumps", image: "/product-detail/related/pump2.png", alt: "DPT TR Series pump" },
  { name: "TKF KE Series", description: "Industrial Pump Solutions", image: "/product-detail/related/pump3.png", alt: "TKF KE Series pump" },
  { name: "ARS UF Series", description: "Multi Stage Pump Solutions", image: "/product-detail/related/pump4.png", alt: "ARS UF Series pump" },
  { name: "ASL Series", description: "Split Case Pumps", image: "/product-detail/related/pump5.png", alt: "ASL Series pump" },
  { name: "TKF Series", description: "Single Stage End Suction Pumps", image: "/product-detail/related/pump6.png", alt: "TKF Series pump" },
  { name: "TKF M Series", description: "Industrial Pump Solutions", image: "/product-detail/related/pump7.png", alt: "TKF M Series pump" },
  { name: "TKF AH Series", description: "Booster Pumps", image: "/product-detail/related/pump8.png", alt: "TKF AH Series pump" },
  { name: "TKF K Series", description: "End Suction Pumps", image: "/product-detail/related/pump9.png", alt: "TKF K Series pump" },
];

const relatedProductsDescription = "Discover the most efficient pumping solution in seconds. Simply enter your technical parameters such as flow rate, pressure, and fluid type, and let our advanced configurator select the ideal Sempa pump for your specific industry needs.";


type RelatedProductsProps = {
  title: ReactNode;
  description?: ReactNode;
  previousLabel?: string;
  nextLabel?: string;
};

/** Page copy is configurable; product images, names and descriptions are shared. */
export default function RelatedProducts({
  title,
  description = relatedProductsDescription,
  previousLabel = "Previous related products",
  nextLabel = "Next related products",
}: RelatedProductsProps) {
  const images=useRelatedProductImages();
  const items=images.map(image=>{const copy=relatedProducts[RELATED_PRODUCT_IMAGES.findIndex(item=>item.id===image.id)];return {name:copy?.name??"",description:copy?.description??"",alt:copy?.alt??"",image:image.src};});
  return (
    <ShowcaseCarousel
      title={title}
      description={description}
      items={items}
      previousLabel={previousLabel}
      nextLabel={nextLabel}
    />
  );
}
