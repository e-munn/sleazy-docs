"use client";
import { useEffect, type RefObject } from "react";
import { storage } from "./storage";

const KEY = "sleazy-counts-last-seen";
const HOUR = 60 * 60 * 1000;
let initialArrivalClaimed = false;

// One arrival per visit, shared across library navigation. Never animate polling updates.
export function useCountArrival(root: RefObject<HTMLElement | null>, ready: boolean) {
  useEffect(() => {
    if (!ready || window.self !== window.top) return;
    let animations: Animation[] = [];
    const remember = () => storage.setItem(KEY, String(Date.now()), true);
    const animate = () => {
      animations.forEach(animation => animation.cancel());
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const nodes = Array.from(root.current?.querySelectorAll<HTMLElement>(".sleazy-count-value") ?? []);
      animations = nodes.filter(node => {
        const rect = node.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < innerHeight && rect.width > 0;
      }).map((node, index) => node.animate(
        reduced ? [{ opacity: 0.5 }, { opacity: 1 }] : [
          { opacity: 0, transform: "translateY(25%) scale(0.97)" },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ],
        { duration: 200, delay: reduced ? 0 : Math.min(index, 3) * 30, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" },
      ));
    };
    const arrive = () => {
      if (document.visibilityState !== "visible") return;
      const lastSeen = Number(storage.getItem(KEY));
      if ((!initialArrivalClaimed && !lastSeen) || (lastSeen > 0 && Date.now() - lastSeen >= HOUR)) animate();
      initialArrivalClaimed = true;
      remember();
    };
    const visibility = () => document.visibilityState === "hidden" ? remember() : arrive();
    arrive();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", remember);
    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === "visible") remember();
    }, 30_000);
    return () => {
      animations.forEach(animation => animation.cancel());
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", remember);
      clearInterval(heartbeat);
      if (document.visibilityState === "visible") remember();
    };
  }, [root, ready]);
}
