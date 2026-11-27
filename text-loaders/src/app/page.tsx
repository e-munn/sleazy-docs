import {Grid} from "sleazy-docs";
import {inklingItems} from "./items";
export default async function Home(){return <Grid libraryId="inkling" items={await inklingItems()}/>;}
