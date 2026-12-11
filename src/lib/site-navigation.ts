export type NavigationLink = {
  label: string;
  href: string;
};

// Legacy exports. Runtime header/footer navigation is managed together by
// site-chrome content and ChromeContentProvider.
export const navigationSections = {
  Corporate: [
    { label: "About Us", href: "/about-us" },
    { label: "History", href: "/history" },
    { label: "Sempa Global", href: "/global" },
    { label: "Sustainability", href: "/sustainability" },
    { label: "E-Mission", href: "/e-mission" },
    { label: "I'm Pump Technology", href: "/im-pump-technology" },
    { label: "Career", href: "/career" },
  ],
  Production: [
    { label: "Production & R&D", href: "/production" },
    { label: "Foundry", href: "/foundry" },
    { label: "Quality & Certification", href: "/quality" },
  ],
  Product: [
    { label: "Pump Series", href: "/pump-series" },
    { label: "All Products", href: "/all-products" },
    { label: "End Suction Pumps", href: "/all-products?series=End%20Suction%20Pumps" },
    { label: "Multi Stage Pumps", href: "/all-products?series=Multi%20Stage%20Pumps" },
    { label: "Sewage Pumps", href: "/all-products?series=Sewage%20Pumps" },
    { label: "In-Line Pumps", href: "/all-products?series=In-Line%20Pumps" },
    { label: "Split Case Pumps", href: "/all-products?series=Split%20Case%20Pumps" },
    { label: "Self Priming Pumps", href: "/all-products?series=Self%20Priming%20Pumps" },
    { label: "Booster Pumps", href: "/all-products?series=Booster%20Pumps" },
    { label: "Fire Fighting Pumps", href: "/all-products?series=Fire%20Fighting%20Pumps" },
  ],
  Media: [
    { label: "Catalogs", href: "/media/all-catalog" },
    { label: "Video Gallery", href: "/media/video" },
    { label: "Photo Gallery", href: "/media/photo" },
    { label: "User Manuals", href: "/media/user-manuals" },
    { label: "Documents & Certificates", href: "/media/documents-certification" },
    { label: "Control Panel Manuals", href: "/media/pump-control-panel" },
    { label: "News & Announcements", href: "/news" },
    { label: "Blog", href: "/blog" },
  ],
  Solutions: [
    { label: "All Solutions", href: "/solutions-category" },
    { label: "Industry", href: "/solutions-detail" },
    { label: "Special Areas", href: "/solutions-category#solution-special-area" },
    { label: "Infrastructure", href: "/solutions-category#solution-infrastructure" },
    { label: "Wastewater Management", href: "/solutions-category#solution-wastewater" },
    { label: "Agriculture", href: "/solutions-category#solution-agriculture" },
    { label: "Green Pump", href: "/green-pump" },
  ],
  Support: [
    { label: "E-Service", href: "/e-service" },
    { label: "FAQ", href: "/faq" },
    { label: "User Manuals", href: "/media/user-manuals" },
    { label: "Contact Us", href: "/contact" },
  ],
} satisfies Record<string, NavigationLink[]>;

export type NavigationSection = keyof typeof navigationSections;

type NavigationGroup = {
  label: NavigationSection;
  href?: string;
  children: NavigationLink[];
};

export const siteNavigation: NavigationGroup[] = Object.entries(navigationSections).map(
  ([label, children]) => ({ label: label as NavigationSection, children }),
);
