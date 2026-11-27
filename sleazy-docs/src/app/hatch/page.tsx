import {Grid} from '@/sleazy/grid';
import {allItems} from '@/sleazy/all-items';

export default async function Page(){return <Grid libraryId="hatch" items={await allItems(['hatch'])}/>;}
