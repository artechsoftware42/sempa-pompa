export type SolutionHotspot = {
  id: string;
  title: string;
  x: number;
  y: number;
  products: {
    id: string;
    image: string | null;
    alt: string;
    name: string;
  }[];
};
const wastewaterProducts: SolutionHotspot["products"] = [
  {
    id: "pump-one",
    image: "/solutions-detail/02.webp",
    alt: "DPT pump",
    name: "DPT",
  },
  {
    id: "pump-two",
    image: "/solutions-detail/03.png",
    alt: "Blue centrifugal DPT-DI pump",
    name: "DPT-DI",
  },
];
// Coordinates refer to the original 1376 × 768 illustration, not its container.
const industryHotspots: SolutionHotspot[] = [
  {
    id: "wastewater-left",
    title: "Wastewater Management",
    x: 19.5,
    y: 50.9,
    products: wastewaterProducts,
  },
  {
    id: "wastewater-center",
    title: "Wastewater Management",
    x: 35.5,
    y: 48.1,
    products: wastewaterProducts,
  },
  {
    id: "wastewater-top",
    title: "Wastewater Management",
    x: 51,
    y: 21.7,
    products: wastewaterProducts,
  },
  {
    id: "wastewater-right",
    title: "Wastewater Management",
    x: 64.2,
    y: 38.3,
    products: wastewaterProducts,
  },
];

export type Solution = {
  slug: string;
  title: string;
  category: "special-area" | "infrastructure" | "wastewater" | "agriculture";
  image: string;
  description: string;
  hotspots: SolutionHotspot[];
};

// Coordinates belong to each map and are percentages of that map's artwork.
// Industry positions are the original saved coordinates. Other maps have their own layouts.
export const solutions: Solution[] = [
  {
    slug: "industry", title: "Industry", category: "special-area", image: "/solutions-detail/SPECIAL_AREA/industry.png",
    description: "We offer advanced water management solutions for industries and specific applications, including mining, Oil & Gas, fish farming, steel production, artificial snowmaking, and various industrial sectors.",
    hotspots: industryHotspots,
  },
  {
    slug: "snowmaking", title: "Snowmaking", category: "special-area", image: "/solutions-detail/SPECIAL_AREA/snow%20making.jpeg",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [
      { id: "snowmaking-intake", title: "Snowmaking Water Supply", x: 40, y: 66, products: wastewaterProducts },
      { id: "snowmaking-station", title: "Snowmaking Pump Station", x: 52, y: 42, products: wastewaterProducts },
      { id: "snowmaking-distribution", title: "Snowmaking Distribution", x: 70, y: 26, products: wastewaterProducts },
    ],
  },
  {
    slug: "mining", title: "Mining", category: "special-area", image: "/solutions-detail/SPECIAL_AREA/mining.jpeg",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [
      { id: "mining-process", title: "Mining Process Water", x: 31, y: 48, products: wastewaterProducts },
      { id: "mining-drainage", title: "Mine Drainage", x: 45, y: 75, products: wastewaterProducts },
      { id: "mining-transfer", title: "Mining Water Transfer", x: 69, y: 43, products: wastewaterProducts },
    ],
  },
  {
    slug: "offshore", title: "Offshore", category: "special-area",
    // A dedicated Offshore map was not supplied; retain the existing Special Area artwork.
    image: "/solutions-category/solutions-detail-special-area-poster.webp",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [
      { id: "offshore-platform", title: "Offshore Platform Supply", x: 85, y: 62, products: wastewaterProducts },
      { id: "offshore-circulation", title: "Offshore Water Circulation", x: 76, y: 66, products: wastewaterProducts },
      { id: "offshore-transfer", title: "Offshore Fluid Transfer", x: 77, y: 55, products: wastewaterProducts },
    ],
  },
  {
    slug: "construction-sites", title: "Construction Sites", category: "infrastructure",
    image: "/solutions-detail/INFRASTRUCTURE_SUPERSTRUCTURE/Construction%20Sites.jpeg",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [],
  },
  {
    slug: "transport", title: "Transport", category: "infrastructure",
    image: "/solutions-detail/INFRASTRUCTURE_SUPERSTRUCTURE/Transport.jpeg",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [],
  },
  {
    slug: "civil-construction", title: "Civil Construction", category: "infrastructure",
    image: "/solutions-detail/INFRASTRUCTURE_SUPERSTRUCTURE/Civil%20Construction.jpeg",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [],
  },
  {
    slug: "road-construction-sites", title: "Road Construction Sites", category: "infrastructure",
    image: "/solutions-detail/INFRASTRUCTURE_SUPERSTRUCTURE/Road%20Construction%20Sites.jpeg",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [],
  },
  {
    slug: "wastewater", title: "Wastewater Management", category: "wastewater",
    image: "/solutions-category/solutions-detail-wastewater-poster.webp",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [],
  },
  {
    slug: "agriculture", title: "Agriculture", category: "agriculture",
    image: "/solutions-category/solutions-detail-agriculture-poster.webp",
    description: "Developing sustainable solutions and creating integrated systems is our area of expertise.",
    hotspots: [],
  },
];

export function solutionHref(slug: string) {
  return `/solutions-detail?slug=${encodeURIComponent(slug)}`;
}
