export const PRODUCT_ASSETS = "/all-products";
export const PRODUCT_SERIES = [
  "End Suction Pumps",
  "Multi Stage Pumps",
  "Sewage Pumps",
  "In-Line Pumps",
  "Split Case Pumps",
  "Self Priming Pumps",
  "Booster Pumps",
  "Fire Fighting Pumps",
  "Vertical Multi Stage Pumps",
  "Horizontal Axial Flow Pumps",
  "Vertical Turbine & Axial Flow Pumps",
];
export const PRODUCT_APPLICATIONS = [
  "Power Plants",
  "Agricultural Irrigation Drainage",
  "Petroleum Industry",
  "Water Treatment and Pressurization",
  "Mining",
  "Chemical Industry",
  "Marine",
  "Fire extinguishing",
  "Food and Beverage Industry",
  "Iron and Steel Industry",
  "Building Systems",
  "Heating, Ventilation and Air Conditioning",
];
export type Product = {
  id: string;
  name: string;
  description: string;
  image: string;
  series: string;
  applications: string[];
};
export const PRODUCTS: Product[] = [
  {
    id: "tkf",
    name: "TKF Series",
    description: "Single Stage End Suction Pumps",
    image: "tkf-80.jpg",
    series: PRODUCT_SERIES[0],
    applications: [PRODUCT_APPLICATIONS[0], PRODUCT_APPLICATIONS[1], PRODUCT_APPLICATIONS[3]],
  },
  {
    id: "tkf-k",
    name: "TKF K Series",
    description: "End Suction Pumps",
    image: "tkf-k-100.jpg",
    series: PRODUCT_SERIES[0],
    applications: [PRODUCT_APPLICATIONS[1], PRODUCT_APPLICATIONS[3], PRODUCT_APPLICATIONS[8]],
  },
  {
    id: "tkf-ke",
    name: "TKF KE Series",
    description: "Industrial Pump Solutions",
    image: "tkf-ke.jpg",
    series: PRODUCT_SERIES[0],
    applications: [PRODUCT_APPLICATIONS[0], PRODUCT_APPLICATIONS[5], PRODUCT_APPLICATIONS[9]],
  },
  {
    id: "tkf-ah",
    name: "TKF AH Series",
    description: "Booster Pumps",
    image: "tkf-ah.jpg",
    series: PRODUCT_SERIES[6],
    applications: [PRODUCT_APPLICATIONS[3], PRODUCT_APPLICATIONS[7]],
  },
  {
    id: "tkf-m",
    name: "TKF M Series",
    description: "Industrial Pump Solutions",
    image: "tkf-m-80.jpg",
    series: PRODUCT_SERIES[0],
    applications: [PRODUCT_APPLICATIONS[2], PRODUCT_APPLICATIONS[4], PRODUCT_APPLICATIONS[5]],
  },
  {
    id: "asl",
    name: "ASL Series",
    description: "Split Case Pumps",
    image: "asl.jpg",
    series: PRODUCT_SERIES[4],
    applications: [PRODUCT_APPLICATIONS[0], PRODUCT_APPLICATIONS[1], PRODUCT_APPLICATIONS[6]],
  },
  {
    id: "ars-uf",
    name: "ARS UF Series",
    description: "End Suction Pumps",
    image: "1-k.jpg",
    series: PRODUCT_SERIES[0],
    applications: [PRODUCT_APPLICATIONS[1], PRODUCT_APPLICATIONS[3], PRODUCT_APPLICATIONS[8]],
  },
  {
    id: "dpt",
    name: "DPT Series",
    description: "Inline Centrifugal Pumps",
    image: "dpt-di.jpg",
    series: PRODUCT_SERIES[3],
    applications: [PRODUCT_APPLICATIONS[0], PRODUCT_APPLICATIONS[3], PRODUCT_APPLICATIONS[9]],
  },
  {
    id: "dpt-tr",
    name: "DPT TR Series",
    description: "Vertical Centrifugal Pumps",
    image: "dpt-tr-100.jpg",
    series: PRODUCT_SERIES[1],
    applications: [PRODUCT_APPLICATIONS[1], PRODUCT_APPLICATIONS[3], PRODUCT_APPLICATIONS[4]],
  },
  {
    id: "axial",
    name: "ASL Series",
    description: "Axial Flow Elbow Propeller Pumps",
    image: "product.webp",
    series: PRODUCT_SERIES[4],
    applications: [PRODUCT_APPLICATIONS[1], PRODUCT_APPLICATIONS[6]],
  },
];

export const productHref = (slug: string) => `/product-detail?slug=${encodeURIComponent(slug)}`;
