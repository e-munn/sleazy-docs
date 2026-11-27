import {DEFAULT_LIBRARY_IDS,parseCuratedKit} from '@/sleazy/curated-kit';
import {Grid} from '@/sleazy/grid';
import {allItems} from '@/sleazy/all-items';
import {searchLibraries} from '@/sleazy/search-libraries';
export const dynamic='force-dynamic';
export default async function Home({searchParams}:{searchParams:Promise<{libraries?:string;kit?:string;preset?:string;name?:string}>}) {
 const params=await searchParams;
 const incoming=parseCuratedKit(new URLSearchParams(Object.entries(params).filter((entry):entry is [string,string]=>typeof entry[1]==='string')),searchLibraries);
 const ids=incoming?.ids||[...new Set((params.libraries||DEFAULT_LIBRARY_IDS.join(',')).split(','))].filter(id=>/^[a-zA-Z0-9._-]{1,100}$/.test(id)).slice(0,20);
 return <Grid libraryId="all" libraryName={`All · ${(incoming?.name||params.kit||'Mine').slice(0,80)}`} includedLibraries={ids} items={await allItems(ids)}/>;
}
