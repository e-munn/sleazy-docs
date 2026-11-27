"use client";
import {Status,StatusIndicator,StatusLabel} from "./component";
export default function Demo(){return (<div className="flex gap-3"><Status status="online"><StatusIndicator/><StatusLabel/></Status><Status status="degraded"><StatusIndicator/><StatusLabel/></Status></div>);}
