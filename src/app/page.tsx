import {readEventsContent} from "@/lib/server/events-store";
import HomeTextSafety from "@/features/home/HomeTextSafety";
import {headers,cookies} from 'next/headers';
import {LANGUAGE_COOKIE,resolveSiteLocale} from '@/lib/site-language';
import {readHomeContent} from '@/lib/server/home-store';
import {readNewsContent} from '@/lib/server/news-store';
import {HomeDataProvider} from '@/features/home/HomeData';
import HomeResponsiveStyles from "@/features/home/HomeResponsiveStyles";
import HomeJourney from "@/features/home/HomeJourney";
import SolutionsMap from "@/components/solutions/SolutionsMap";
import SolutionsSection from "@/features/home/solutions/SolutionsSection";
import SolutionsFactory from "@/features/home/solutions-factory/SolutionsFactory";
import StackCards from "@/features/home/stack-cards/StackCards";
import SempaGlobal from "@/components/sempa-global/SempaGlobal";
import Smartpump from "@/features/home/smart-pump/SmartPump";
import HomeDeferredSections from "@/features/home/HomeDeferredSections";

export default async function HomePage() {
 const locale=resolveSiteLocale((await headers()).get("x-sempa-locale"),(await cookies()).get(LANGUAGE_COOKIE)?.value);const [content,news,events]=await Promise.all([readHomeContent(locale),readNewsContent(locale),readEventsContent(locale)]);
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  return (
    <HomeDataProvider content={content} news={news} events={events} today={today} locale={locale}><main data-home-page className="relative isolate w-full overflow-x-clip bg-[#061824] max-lg:bg-[linear-gradient(90deg,#e2f2ff,#cce5ff_50%,#f7fbff)]">
      <HomeResponsiveStyles /><HomeTextSafety />
      <HomeJourney />
      <SolutionsSection mapContent={<SolutionsMap fullscreen />} />
      <SolutionsFactory />
      <StackCards />
      <SempaGlobal />
      <Smartpump />
      <HomeDeferredSections />
    </main></HomeDataProvider>
  );
}
