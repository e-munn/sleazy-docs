"use client";

import type { ReactNode } from "react";

// Wraps a preview so its controls work: clicks and keys on a control stay with the control,
// so they don't also copy the card. Clicking anywhere else on the card still copies.
export function Live({ children }: { children: ReactNode }) {
  const own = (target: EventTarget) => (target as Element).closest("button, input, [role=switch], [role=checkbox], [role=slider], [role=tab]");
  return (
    <div
      className="hatch-live"
      onClick={event => own(event.target) && event.stopPropagation()}
      onKeyDown={event => own(event.target) && event.stopPropagation()}
    >
      {children}
    </div>
  );
}
