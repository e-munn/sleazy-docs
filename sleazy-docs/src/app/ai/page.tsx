import {Grid} from "@/sleazy/grid";
import {aiItems} from "@/sleazy/ai-items";

export default async function Page(){return <Grid libraryId="ai-elements" items={await aiItems()}/>;}
