"use client";
import {Rating,RatingButton} from "./component";
export default function Demo(){return (<Rating defaultValue={3}>{Array.from({length:5},(_,i)=><RatingButton key={i}/>)}</Rating>);}
