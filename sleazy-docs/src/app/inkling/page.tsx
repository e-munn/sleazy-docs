import {Grid} from '@/sleazy/grid';
import {allItems} from '@/sleazy/all-items';

export default async function Page(){return <Grid libraryId="inkling" items={await allItems(['inkling'])}/>;}
