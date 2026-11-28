import HomeResponsiveStyles from "@/features/home/HomeResponsiveStyles";
import HomeJourney from "@/features/home/HomeJourney";
import SolutionsMap from "@/components/solutions/SolutionsMap";
import SolutionsSection from "@/features/home/solutions/SolutionsSection";
import SolutionsFactory from "@/features/home/solutions-factory/SolutionsFactory";
import StackCards from "@/features/home/stack-cards/StackCards";
import SempaGlobal from "@/components/sempa-global/SempaGlobal";
import Smartpump from "@/features/home/smart-pump/SmartPump";
import HomeDeferredSections from "@/features/home/HomeDeferredSections";

export default function HomePage() {
  return (
    <main data-home-page className="relative isolate w-full overflow-x-clip bg-[#061824] max-lg:bg-[linear-gradient(90deg,#e2f2ff,#cce5ff_50%,#f7fbff)]">
      <HomeResponsiveStyles />
      <HomeJourney />
      <SolutionsSection mapContent={<SolutionsMap fullscreen />} />
      <SolutionsFactory />
      <StackCards />
      <SempaGlobal compactApplyHref="/global" />
      <Smartpump />
      <HomeDeferredSections />
    </main>
  );
}
