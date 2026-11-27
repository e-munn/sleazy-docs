import { storage } from "./storage";
// No login needed. Once someone has been saving things of their own for a little while,
// a one-time note says it only lives in this browser until they sign up.
// The first save starts a 2-minute clock; the note waits for a later save after that,
// so someone who tweaks one thing and leaves is never nagged.

const FIRST = "sleazy-first-save";
const SHOWN = "sleazy-saved";
const GRACE = 2 * 60 * 1000;

// Call whenever something personal is saved.
export function remember() {
  if (Date.now() - Number(storage.getItem(SHOWN)) < 7 * 24 * 60 * 60 * 1000) return;
  const first = Number(storage.getItem(FIRST));
  if (!first) return storage.setItem(FIRST, String(Date.now()));
  if (Date.now() - first < GRACE) return;
  storage.setItem(SHOWN, String(Date.now()));
  window.dispatchEvent(new Event("sleazy-saved"));
}
