import SolutionsCategoryPage from '@/features/solutions-category/solutions-categoryPage';
import {SolutionsDataProvider} from '@/features/solutions-detail/SolutionsData';
import {readSolutionsContent} from '@/lib/server/solutions-store';
import {cookies} from 'next/headers';
import {LANGUAGE_COOKIE,resolveSiteLocale} from '@/lib/site-language';
export const dynamic='force-dynamic';
export default async function Page(){const locale=resolveSiteLocale(undefined,(await cookies()).get(LANGUAGE_COOKIE)?.value),value=await readSolutionsContent(locale);return <SolutionsDataProvider value={value} locale={locale}><SolutionsCategoryPage/></SolutionsDataProvider>;}
