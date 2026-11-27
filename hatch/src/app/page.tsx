import {Grid} from "sleazy-docs";
import {hatchItems} from "./items";
export default async function Home(){return <Grid libraryId="hatch" items={await hatchItems()}/>;}
