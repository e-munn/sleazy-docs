"use client";
import {Tooltip} from '@base-ui/react/tooltip';
import type {ReactElement,ReactNode} from 'react';
// Each target waits the same time; moving between targets never skips the cue.
export function HoverDetail({detail,children}:{detail:ReactNode;children:ReactElement}){
 return <Tooltip.Root><Tooltip.Trigger delay={450} closeDelay={80} render={children} className="sleazy-hover-detail"/>
  <Tooltip.Portal><Tooltip.Positioner side="top" sideOffset={8} className="sleazy-detail-positioner"><Tooltip.Popup className="sleazy-detail-popup">{detail}</Tooltip.Popup></Tooltip.Positioner></Tooltip.Portal>
 </Tooltip.Root>;
}
