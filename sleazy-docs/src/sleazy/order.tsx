"use client";
import { storage } from "./storage";

import { AiMagicIcon, ArrowDown01Icon, ArrowUpDownIcon, LayoutGridIcon, StarIcon, Tick02Icon } from "@hugeicons-pro/core-stroke-rounded";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { remember } from "./identity";

// How the grid is ordered. Auto is the default: it puts what this person copies most first,
// and asks the AI to refine that when Sleazy Docs has an AI key.
export type Order = "auto" | "popular" | "category";

const CHOICES: { value: Order; label: string; icon: typeof StarIcon; note?: string; description: string }[] = [
  {
    value: "auto",
    label: "Auto",
    icon: AiMagicIcon,
    note: "Recommended",
    description: "Ordered for you: what you copy most comes first, followed by what usually goes with it. Gets sharper the more you use Sleazy.",
  },
  { value: "popular", label: "Popular", icon: StarIcon, description: "What everyone on Sleazy copies most, all time." },
  {
    value: "category",
    label: "Category",
    icon: LayoutGridIcon,
    description: "Grouped by what they do, under simple labels. The groups you use most come first.",
  },
];

const KEY = "sleazy-order";
let order: Order = "auto";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => (listeners.add(fn), () => listeners.delete(fn));
const setOrder = (value: Order) => ((order = value), listeners.forEach(fn => fn()));
export const useOrder = () => useSyncExternalStore(subscribe, () => order, () => "auto" as Order);

export function OrderMenu() {
  const value = useOrder();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  // Resting on an option for a moment shows its description at the foot of the menu.
  const [described, setDescribed] = useState<Order | null>(null);
  const dwell = useRef<ReturnType<typeof setTimeout>>(undefined);
  const describe = (value: Order | null, wait: number) => {
    clearTimeout(dwell.current);
    dwell.current = setTimeout(() => setDescribed(value), wait);
  };
  useEffect(() => () => clearTimeout(dwell.current), []);

  // Restore the saved choice once in the browser.
  useEffect(() => {
    const restore=()=>{const saved=storage.getItem(KEY);setOrder(saved==="popular"||saved==="category"?saved:"auto");};
    restore();window.addEventListener("sleazy-synced",restore);
    return ()=>window.removeEventListener("sleazy-synced",restore);
  }, []);

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const current = CHOICES.find(c => c.value === value)!;
  return (
    <span ref={root} className="sleazy-order">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={`Order: ${current.label}`} onClick={() => setOpen(!open)}>
        <HugeiconsIcon icon={ArrowUpDownIcon} size={18} strokeWidth={2} />
        <span className={value === "auto" ? "sleazy-auto" : undefined}>{current.label}</span>
        <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={2} />
      </button>
      {open ? (
        <div className="sleazy-order-menu" role="menu" aria-label="Order" onPointerLeave={() => describe(null, 0)}>
          {CHOICES.map(choice => (
            <button
              key={choice.value}
              type="button"
              role="menuitemradio"
              aria-checked={value === choice.value}
              aria-describedby={described === choice.value ? "sleazy-order-desc" : undefined}
              onPointerEnter={() => describe(choice.value, 350)}
              onFocus={() => describe(choice.value, 0)}
              onClick={() => {
                setOrder(choice.value);
                storage.setItem(KEY, choice.value);
                remember();
                setOpen(false);
                setDescribed(null);
              }}
            >
              <HugeiconsIcon icon={choice.icon} size={16} strokeWidth={2} />
              <span className={choice.value === "auto" ? "sleazy-auto" : undefined}>{choice.label}</span>
              {choice.note ? <small>{choice.note}</small> : null}
              {value === choice.value ? <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2} /> : null}
            </button>
          ))}
          {described ? (
            <p id="sleazy-order-desc" className="sleazy-order-desc" key={described}>
              {CHOICES.find(c => c.value === described)!.description}
            </p>
          ) : null}
        </div>
      ) : null}
    </span>
  );
}
