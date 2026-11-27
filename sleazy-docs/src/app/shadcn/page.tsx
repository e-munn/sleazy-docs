import {Grid} from "@/sleazy/grid";
import {shadcnItems} from "@/sleazy/shadcn-items";

export default async function Page(){return <Grid libraryId="shadcn" items={await shadcnItems()}/>;}
