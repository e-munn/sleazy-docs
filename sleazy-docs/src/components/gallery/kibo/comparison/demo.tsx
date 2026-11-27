"use client";
import {Comparison,ComparisonItem,ComparisonHandle} from "./component";
export default function Demo(){return (<Comparison className="h-36 w-64 rounded-xl"><ComparisonItem position="left"><div className="grid h-36 w-64 place-items-center bg-amber-100 text-amber-900">Before</div></ComparisonItem><ComparisonItem position="right"><div className="grid h-36 w-64 place-items-center bg-emerald-200 text-emerald-900">After</div></ComparisonItem><ComparisonHandle/></Comparison>);}
