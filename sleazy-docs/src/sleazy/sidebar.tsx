"use client";
import {HoverDetail} from "./hover-detail";
import {ModifierKey,useMacKeyboard} from "./keyboard";
import { findKnownLibrary, libraryForLink, libraryLabel, libraryDirectory, mergeLibraryDirectory, matchesLibrary, type KnownLibrary } from "./library-directory";
import { DEFAULT_LIBRARY_IDS, parseCuratedKit, curatedKitTarget } from "./curated-kit";
import { searchLibraries } from "./search-libraries";
import { Stream } from "./stream";
import { SiLinear, SiVercel } from "@icons-pack/react-simple-icons";
import { tasteKitPrompt } from "./taste-kit";
import { storage } from "./storage";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Add01Icon, AiMagicIcon, Copy01Icon, Tick02Icon, ArrowLeft01Icon, ArrowRight01Icon, ArrowUpRight01Icon, CommandIcon, Delete02Icon, DrawingCompassIcon, Link01Icon, MoreHorizontalIcon, Tag01Icon } from "@hugeicons-pro/core-stroke-rounded";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { remember } from "./identity";
import { HATCH, INKLING, SLEAZY } from "./sites";

// The developer's top component libraries, by name. Each one opens its own grid gallery.
// Kept in this browser; ⌘1–9 open libraries and ⌘0 opens the group.
// role: what part of a taste it plays, such as Base, AI, Loaders or Texture.
type Library = { name: string; href: string; role?: string };

const MAX = 10;
// The sidebar's width in pixels; the rail drags it by this much.
export const SIDEBAR = 260;
const KEY = "sleazy-libraries";
// Sleazy Docs itself (its galleries and its API), and the other Sleazy sites.
export { SLEAZY };
// A library with a shadcn registry gets a Sleazy gallery; anything else is linked as it is.
const gallery = (host: string) => `${SLEAZY}/lib/${host}`;

// Curated lists of libraries, loaded with a link: ?stack=popular. Add one per audience or person
// (use a code, not their name). "popular" is also what a first-time visitor starts with.
const STACKS: Record<string, { label: string; libraries: Library[] }> = {
  popular: {
    label: "Popular",
    libraries: [
      { name: "shadcn/ui", href: `${SLEAZY}/shadcn` },
      { name: "Vercel AI SDK", href: `${SLEAZY}/ai` },
      { name: "Magic UI", href: gallery("magicui.design") },
      { name: "Aceternity UI", href: gallery("ui.aceternity.com") },
      { name: "React Bits", href: gallery("reactbits.dev") },
    ],
  },
  "ai-chat": {
    label: "AI chat",
    libraries: [
      { name: "Vercel AI SDK", href: `${SLEAZY}/ai` },
      { name: "shadcn/ui", href: `${SLEAZY}/shadcn` },
      { name: "Kibo UI", href: gallery("www.kibo-ui.com") },
      { name: "Inkling", href: `${SLEAZY}/inkling` },
    ],
  },
  elijah: {
    label: "Elijah's",
    libraries: [
      { name: "Vercel AI SDK", href: `${SLEAZY}/ai` },
      { name: "Inkling", href: `${SLEAZY}/inkling` },
      { name: "Hatch", href: `${SLEAZY}/hatch` },
      { name: "shadcn", href: `${SLEAZY}/shadcn` },
    ],
  },
};
const DEFAULTS = DEFAULT_LIBRARY_IDS.map(id=>({name:searchLibraries[id].name,href:searchLibraries[id].url}));
const LOCAL_HOSTS=new Set(["www.aisdkagents.com","aisdkagents.com","circleloaders.dominikakissi.com","base-ui.com","sonner.emilkowal.ski","vaul.emilkowal.ski","cmdk.paco.me","motion.dev","www.kibo-ui.com","kibo-ui.com","magicui.design","ui.aceternity.com","reactbits.dev"]);
function localLibraries(libraries:Library[]):Library[] {
 return libraries.map(lib=>{try{const url=new URL(lib.href);const known=findKnownLibrary(lib.href);if(known?.galleryPath)return {...lib,href:SLEAZY+known.galleryPath};if(url.origin===SLEAZY&&url.pathname==="/lib/transitions.dev")return {...lib,href:SLEAZY+"/imports/transitions"};if(url.origin===HATCH)return {...lib,href:SLEAZY+"/hatch"};if(url.origin===INKLING)return {...lib,href:SLEAZY+"/inkling"};if(url.origin===SLEAZY&&url.pathname==="/")return {...lib,href:SLEAZY+"/ai"};const host=url.hostname;return LOCAL_HOSTS.has(host)?{...lib,href:gallery(host==="kibo-ui.com"?"www.kibo-ui.com":host==="aisdkagents.com"?"www.aisdkagents.com":host)}:lib;}catch{return lib;}});
}

// Tastes: named sets of libraries that share a style, one per role (a base kit, an AI kit, blocks,
// loaders, a background texture). The person's own list is "Mine"; presets sit beside it. The sidebar
// shows one taste at a time, with arrows to slide between them.
// locked: a preset, shown as designed and never changed.
// icon: shown beside the name (presets only; they're never saved, so it can be any element).
type Taste = { id: string; name: string; libraries: Library[]; locked?: boolean; icon?: React.ReactNode };
const TASTES = "sleazy-tastes";
const PRESETS: Taste[] = [
  {
    id: "architect",
    name: "Architect",
    locked: true,
    icon: <HugeiconsIcon icon={DrawingCompassIcon} size={15} strokeWidth={2} />,
    libraries: [
      { name: "Hatch UI", href: `${SLEAZY}/hatch`, role: "Texture" },
      { name: "shadcn/ui", href: `${SLEAZY}/shadcn`, role: "Base" },
      // Access status is shown inside Sleazy when source is not available.
      { name: "AI SDK Agents", href: gallery("www.aisdkagents.com"), role: "AI" },
      { name: "Text Loaders", href: `${SLEAZY}/inkling`, role: "Loaders" },
      // Standalone SVG source imported into a local gallery.
      { name: "Circle Loaders", href: gallery("circleloaders.dominikakissi.com"), role: "Loaders" },
    ],
  },
  {
    // Vercel's own stack and look: shadcn, the AI SDK's components, quiet shimmer loading,
    // and the grid and dot backgrounds of vercel.com.
    id: "vercel",
    name: "Vercel",
    locked: true,
    icon: (
      <svg viewBox="0 0 76 65" width={13} height={11} aria-hidden="true">
        <path d="M37.53 0 75.05 65H0z" fill="currentColor" />
      </svg>
    ),
    libraries: [
      { name: "shadcn/ui", href: `${SLEAZY}/shadcn`, role: "Base" },
      { name: "Vercel AI SDK", href: `${SLEAZY}/ai`, role: "AI" },
      { name: "Text Loaders", href: `${SLEAZY}/inkling`, role: "Loaders" },
      { name: "Magic UI", href: gallery("magicui.design"), role: "Texture" },
    ],
  },
  {
    // Emil Kowalski’s UI stack, rendered locally from the real packages.
    id: "emilkowalski",
    name: "emilkowalski",
    locked: true,
    // eslint-disable-next-line @next/next/no-img-element
    icon: <img src="https://github.com/emilkowalski.png?size=40" alt="" width={16} height={16} className="sleazy-taste-avatar" />,
    libraries: [
      { name: "Base UI", href: gallery("base-ui.com"), role: "Primitives" },
      { name: "Sonner", href: gallery("sonner.emilkowal.ski"), role: "Toasts" },
      { name: "Vaul", href: gallery("vaul.emilkowal.ski"), role: "Drawers" },
      { name: "cmdk", href: gallery("cmdk.paco.me"), role: "Command" },
      { name: "Motion", href: gallery("motion.dev"), role: "Animation" },
    ],
  },
];

// Their own saved tastes, then the presets, always fresh from here (locked, so never saved).
// First visit: their old list becomes "Mine".
function visiblePresets():Taste[] {
  let hidden:string[]=[];try{hidden=JSON.parse(storage.getItem("sleazy-hidden-tastes")||"[]");}catch{}
  return PRESETS.filter(taste=>!hidden.includes(taste.id));
}
function loadTastes(): Taste[] {
  try {
    const saved: Taste[] = JSON.parse(storage.getItem(TASTES) ?? "null");
    const own = Array.isArray(saved) ? saved.filter(t => !t.locked && !PRESETS.some(p => p.id === t.id)) : [];
    if (Array.isArray(saved) && (own.length || visiblePresets().length)) return [...own.map(t=>({...t,libraries:localLibraries(t.libraries)})), ...visiblePresets()];
  } catch {}
  return [{ id: "mine", name: "Mine", libraries: load() }, ...visiblePresets()];
}

function load(): Library[] {
  try {
    return localLibraries(JSON.parse(storage.getItem(KEY) ?? "null") ?? DEFAULTS);
  } catch {
    return DEFAULTS;
  }
}

// Is this library the page we're on? localhost and 127.0.0.1 count as the same machine.
function isHere(href: string, pathname = location.pathname) {
  try {
    const u = new URL(href);
    const local = (h: string) => h === "localhost" || h === "127.0.0.1";
    const sameHost = u.hostname === location.hostname || (local(u.hostname) && local(location.hostname));
    return sameHost && u.port === location.port && u.pathname === pathname;
  } catch {
    return false;
  }
}

// Names a pasted link (Sleazy Docs' API, reachable from every local site).
const API = `${SLEAZY}/api/library-name`;

// Popular picks, offered in the add dialog after anything this person uses a lot.
const SUGGESTIONS: Library[] = [
  { name: "shadcn/ui", href: "https://ui.shadcn.com" },
  { name: "Magic UI", href: "https://magicui.design" },
  { name: "Aceternity UI", href: "https://ui.aceternity.com" },
  { name: "React Bits", href: "https://reactbits.dev" },
  { name: "Motion Primitives", href: "https://motion-primitives.com" },
  { name: "Kibo UI", href: "https://www.kibo-ui.com" },
];

// Libraries this person has copied from at least this many times count as significant usage.
const SIGNIFICANT = 3;

// Sleazy galleries they copy from a lot, most used first: { name, href, uses }.
// Copy counts are kept per page, so this reads every page's total.
function usedALot(): (Library & { uses: number })[] {
  let copied: Record<string, Record<string, number>> = {};
  try {
    copied = JSON.parse(storage.getItem("sleazy-copied") ?? "{}");
  } catch {}
  const known = new Map([...Object.values(STACKS).flatMap(s => s.libraries), ...SUGGESTIONS].map(lib => [lib.href, lib.name]));
  return Object.entries(copied)
    .map(([path, counts]) => {
      const href = SLEAZY + path;
      const uses = Object.values(counts).reduce((a, b) => a + b, 0);
      return { name: known.get(href) ?? hostOf(href), href, uses };
    })
    .filter(lib => lib.uses >= SIGNIFICANT)
    .sort((a, b) => b.uses - a.uses);
}

// A typed link as a full address, or "" until it looks like one.
function toHref(link: string) {
  const text = link.trim();
  if (!text.includes(".")) return "";
  return /^https?:\/\//.test(text) ? text : `https://${text}`;
}

// Sleazy's own built-in galleries, and the sites their components come from.
const BUILT_IN: Record<string, string> = { [`${SLEAZY}/`]: "elements.ai-sdk.dev", [`${SLEAZY}/shadcn`]: "ui.shadcn.com" };

// The site a library comes from, whether it's linked directly or shown as a Sleazy gallery.
const hostOf = (href: string) => {
  if (BUILT_IN[href]) return BUILT_IN[href];
  try {
    const u = new URL(href);
    const host = u.pathname.startsWith("/lib/") ? u.pathname.slice(5).split("/")[0] : u.hostname;
    return host.replace(/^www\./, "");
  } catch {
    return "";
  }
};

// Puts loaded libraries first, drops repeats, keeps at most ten.
function merge(first: Library[], rest: Library[]) {
  const seen = new Set<string>();
  return [...first, ...rest].filter(lib => !seen.has(lib.href) && seen.add(lib.href)).slice(0, MAX);
}

const shortcut = (i: number) => i + 1;

export function Sidebar({ open, offset, instant, site, onAbout, onBrowse }: { open: boolean; offset: number | null; instant?: boolean; site: string; onAbout: () => void; onBrowse: (keyboard: boolean) => void }) {
  const router = useRouter();
  const collapseOnLeave = useRef(false);
  useEffect(() => { if (!open) collapseOnLeave.current = false; }, [open]);
  const pathname = usePathname();
  const [tastes, setTastes] = useState<Taste[]>([{ id: "mine", name: "Mine", libraries: DEFAULTS }, ...PRESETS]);
  const [current, setCurrent] = useState(0);
  const libs = tastes[current]?.libraries ?? DEFAULTS;
  const [mounted, setMounted] = useState(false);
  const [kitCopied,setKitCopied]=useState(false);
  const [kitInfoDismissed,setKitInfoDismissed]=useState(true);
  useEffect(() => { setKitInfoDismissed(true); }, [pathname]);
  useEffect(() => {
    if (kitInfoDismissed) return;
    const dismiss = (event: PointerEvent) => {
      if (!(event.target as Element).closest(".sleazy-group-info-anchor")) setKitInfoDismissed(true);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [kitInfoDismissed]);
  const [deletedKit,setDeletedKit]=useState<{tastes:Taste[];index:number;hidden:string|null}|null>(null);
  function deleteKit() {
    if(tastes.length<2)return;
    clearTimeout(pending.current);clearTimeout(settling.current);
    const removed=tastes[current];
    const hidden=storage.getItem("sleazy-hidden-tastes");
    setDeletedKit({tastes,index:current,hidden});
    if(removed.locked){let ids:string[]=[];try{ids=JSON.parse(hidden||"[]");}catch{}storage.setItem("sleazy-hidden-tastes",JSON.stringify([...new Set([...ids,removed.id])]));}
    const next=tastes.filter(taste=>taste.id!==removed.id);const index=Math.min(current,next.length-1);
    storage.setItem(TASTES,JSON.stringify(next.filter(taste=>!taste.locked)));
    setTastes(next);setCurrent(index);setKitInfoDismissed(true);remember();
    requestAnimationFrame(()=>{if(viewport.current)viewport.current.scrollLeft=index*viewport.current.clientWidth;if(nameTrack.current)nameTrack.current.style.transform=`translateX(${-index*100}%)`;});
    const target=new URL(allHref(next[index]));if(target.origin===location.origin)router.push(target.pathname+target.search,{scroll:false});else location.href=target.href;
  }
  function undoDeleteKit(){
    if(!deletedKit)return;
    storage.setItem(TASTES,JSON.stringify(deletedKit.tastes.filter(taste=>!taste.locked)));
    if(deletedKit.hidden===null)storage.removeItem("sleazy-hidden-tastes");else storage.setItem("sleazy-hidden-tastes",deletedKit.hidden);
    setTastes(deletedKit.tastes);setCurrent(deletedKit.index);remember();
    const target=new URL(allHref(deletedKit.tastes[deletedKit.index]));if(target.origin===location.origin)router.push(target.pathname+target.search,{scroll:false});else location.href=target.href;
    const index=deletedKit.index;requestAnimationFrame(()=>{if(viewport.current)viewport.current.scrollLeft=index*viewport.current.clientWidth;if(nameTrack.current)nameTrack.current.style.transform=`translateX(${-index*100}%)`;});setDeletedKit(null);
  }
  const [kitCopyError,setKitCopyError]=useState(false);
  const kitTimer=useRef<ReturnType<typeof setTimeout>>(undefined);
  const kitAttempt=useRef(0);
  useEffect(()=>{kitAttempt.current++;setKitCopied(false);setKitCopyError(false);clearTimeout(kitTimer.current);},[current]);
  useEffect(()=>()=>{kitAttempt.current++;clearTimeout(kitTimer.current);},[]);
  async function copyKit(){
    const attempt=++kitAttempt.current;
    try {await navigator.clipboard.writeText(tasteKitPrompt(tastes[current]));}
    catch {if(attempt===kitAttempt.current)setKitCopyError(true);return;}
    if(attempt!==kitAttempt.current)return;
    setKitCopyError(false);setKitCopied(true);clearTimeout(kitTimer.current);
    kitTimer.current=setTimeout(()=>setKitCopied(false),1600);
  }
  const [menu, setMenu] = useState<number | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [link, setLink] = useState("");
  const [name, setName] = useState("");
  // The AI's suggested name, shown as a badge in the name field until it's kept, deleted or edited.
  const [preset, setPreset] = useState<string | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const isMac = useMacKeyboard();
  const [finding, setFinding] = useState(false);
  // Whether the link publishes a shadcn registry, so it opens as a Sleazy gallery.
  const [registry, setRegistry] = useState(false);
  // Name stays off until the lookup for the current link has had its go.
  const [attempted, setAttempted] = useState(false);
  // Once a badge is in place and the field is enabled, the cursor moves right after it.
  useEffect(() => {
    if (preset && attempted) nameInput.current?.focus();
  }, [preset, attempted]);
  // Worked out when the dialog opens: their heavy use first, then popular.
  const [suggested, setSuggested] = useState<(Library & { uses?: number })[]>([]);
  const [directory, setDirectory] = useState<KnownLibrary[]>(libraryDirectory);
  const libraryKey = (href: string) => libraryForLink(href, SLEAZY)?.id ?? href.replace(/\/$/, "");
  const listedKeys = new Set(libs.map(lib => libraryKey(lib.href)));
  const results: (Library & {uses?: number})[] = link.trim() ? directory
    .filter(lib => !listedKeys.has(lib.id) && matchesLibrary(lib, link))
    .slice(0, 12).map(lib => ({name:libraryLabel(lib),href:lib.origin})) : suggested;
  function pickLibrary(lib: Library) {
    named.current = true;
    const known = libraryForLink(lib.href, SLEAZY) ?? directory.find(item => item.origin === lib.href);
    setLink(known?.origin ?? lib.href);
    setName(""); setPreset(lib.name); setAttempted(true);
    setRegistry(Boolean(known?.galleryPath));
  }
  // Once the name is typed or picked, the AI leaves it alone.
  const named = useRef(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    const restore=()=>{const loaded=loadTastes();setTastes(loaded);setCurrent(current => Math.min(current, loaded.length - 1));};
    let initial=loadTastes();
    const params=new URLSearchParams(location.search);
    const incoming=location.pathname === "/about" ? null : parseCuratedKit(params,searchLibraries);
    let selected=initial.findIndex(taste=>taste.name===params.get("kit"));
    if(incoming) {
      const fresh=!storage.getItem(TASTES)&&!storage.getItem(KEY);
      const libraries=incoming.ids.map(id=>({name:searchLibraries[id].name,href:searchLibraries[id].url}));
      const mine=initial.find(taste=>taste.id==="mine");
      // Imports are idempotent, including React's development effect replay.
      const id=curatedKitTarget(incoming.ids,mine?.libraries.map(lib=>lib.href),searchLibraries,fresh);
      const imported:Taste={id,name:id==="mine"?"Mine":incoming.name,libraries};
      const own=initial.filter(taste=>!taste.locked&&taste.id!==id);
      initial=fresh?[imported,...visiblePresets()]:[...own,imported,...visiblePresets()];
      storage.setItem(TASTES,JSON.stringify(initial.filter(taste=>!taste.locked)));
      selected=initial.findIndex(taste=>taste.id===id);remember();
    }
    selected=Math.max(0,selected);
    setTastes(initial);setCurrent(selected);
    if(location.origin===SLEAZY && location.pathname==="/" && (incoming||!params.has("libraries"))) {
      const target=new URL(allHref(initial[selected]));if(params.has("q"))target.searchParams.set("q",params.get("q")!);
      router.replace(target.pathname+target.search,{scroll:false});
    }
    setMounted(true);window.addEventListener("sleazy-synced",restore);
    return ()=>window.removeEventListener("sleazy-synced",restore);
  }, []);

  // A link can load libraries: ?stack=popular for a curated list, or ?libs=magicui.design,reactbits.dev
  // for any sites. They go to the top of this person's list, then the parameters leave the address.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const stack = STACKS[params.get("stack") ?? ""];
    const hosts = (params.get("libs") ?? "").split(",").map(h => h.trim()).filter(Boolean);
    if (!stack && !hosts.length) return;
    params.delete("stack");
    params.delete("libs");
    history.replaceState(null, "", location.pathname + (params.size ? `?${params}` : "") + location.hash);
    (async () => {
      const named = await Promise.all(
        hosts.map(async host => {
          try {
            const data = await (await fetch(`${API}?url=${encodeURIComponent(`https://${host}`)}`)).json();
            return { name: data.name ?? host, href: data.galleryPath ? SLEAZY+data.galleryPath : data.registry ? gallery(host) : data.canonicalUrl || `https://${host}` };
          } catch {
            return { name: host, href: `https://${host}` };
          }
        }),
      );
      const loaded = [...(stack?.libraries ?? []), ...named];
      save(prev => merge(loaded, prev));
      flash(stack ? `Loaded the ${stack.label} stack.` : `Loaded ${loaded.length} libraries.`);
    })();
  }, []);

  // Saves the showing taste's libraries: a new list, or a change worked out from the latest one.
  // Presets are locked: saving while one is showing does nothing.
  function save(next: Library[] | ((prev: Library[]) => Library[])) {
    setTastes(prev => {
      if (prev[current]?.locked) return prev;
      const updated = prev.map((taste, i) =>
        i === current ? { ...taste, libraries: typeof next === "function" ? next(taste.libraries) : next } : taste,
      );
      storage.setItem(TASTES, JSON.stringify(updated.filter(t => !t.locked)));
      return updated;
    });
    remember();
  }

  function allHref(taste: Taste) {
    const ids=taste.libraries.map(lib=>new URL(lib.href).pathname.match(/^\/imports\/([a-zA-Z0-9._-]+)$/)?.[1] || Object.entries(searchLibraries).find(([,library])=>library.url.replace(/\/$/, "")===lib.href.replace(/\/$/, ""))?.[0]).filter(Boolean);
    return `${SLEAZY}/?libraries=${encodeURIComponent(ids.join(","))}&kit=${encodeURIComponent(taste.name)}`;
  }
  const allSelected = mounted && pathname === "/" && isHere(SLEAZY + "/", pathname);
  // The carousel: arrows and ⌘←/⌘→ scroll it (wrapping around); swipes scroll it too.
  // Wherever it settles is the taste, and the gallery follows (see settle).
  const viewport = useRef<HTMLDivElement>(null);
  const nameTrack = useRef<HTMLSpanElement>(null);
  const carouselTarget = useRef<number | null>(null);
  const go = (index: number) => {
    clearTimeout(pending.current);
    clearTimeout(settling.current);
    const el = viewport.current;
    const n = tastes.length;
    const next = (index + n) % n;
    carouselTarget.current = next;
    collapseOnLeave.current = false;
    show(next);
    if (el) el.scrollTo({ left: next * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  useEffect(() => {
    if (!open || !mounted) return;
    for (const step of [-1, 1]) {
      const taste = tastes[(current + step + tastes.length) % tastes.length];
      const url = new URL(allHref(taste));
      if (url.origin === location.origin) router.prefetch(url.pathname + url.search);
    }
  }, [open, mounted, current, tastes, router]);

  // Keyboard: ⌘← and ⌘→, except while typing in a field that has text (there they move the caret).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (document.querySelector(".sleazy-about")) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const field = event.target as HTMLInputElement;
      if ((field.tagName === "INPUT" || field.tagName === "TEXTAREA") && field.value) return;
      event.preventDefault();
      go(current + (event.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Switching taste keeps your place: position 2 here is position 2 there (tastes are ordered by role).
  // Outside Sleazy it takes the taste's first Sleazy gallery instead; with none, the page stays.
  // The gallery loads once you stop for a moment, and the sidebar reopens there.
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);
  const internal = (href: string) => {
    try { return [SLEAZY, INKLING, HATCH].includes(new URL(href).origin); } catch { return false; }
  };
  function show(index: number) {
    clearTimeout(pending.current);
    if (index === current) return;
    
    setCurrent(index);
    setMenu(null);
    const pick = {href: allHref(tastes[index])};
    clearTimeout(pending.current);
    if (!pick) return;
    const destination = new URL(pick.href);
    const sameSite = destination.origin === location.origin || (
      ["localhost", "127.0.0.1"].includes(destination.hostname) &&
      ["localhost", "127.0.0.1"].includes(location.hostname) && destination.port === location.port
    );
    const route = destination.pathname + destination.search + destination.hash;
    if (sameSite) router.prefetch(route);
    {
      if (sameSite) {
        router.push(route, { scroll: false });
        return;
      }
      if (open) {try {sessionStorage.setItem("sleazy-reopen", "1");} catch {}}
      location.href = pick.href;
    }
  }

  // Wherever a scroll settles is the taste.
  const settling = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => {
    clearTimeout(pending.current);
    clearTimeout(settling.current);
  }, []);
  useEffect(() => { clearTimeout(pending.current); }, [pathname]);
  function settle() {
    const scroller = viewport.current;
    if (scroller && nameTrack.current && scroller.clientWidth) nameTrack.current.style.transform = `translateX(${-100 * scroller.scrollLeft / scroller.clientWidth}%)`;
    clearTimeout(pending.current);
    clearTimeout(settling.current);
    settling.current = setTimeout(() => {
      const el = viewport.current;
      if (el) {
        const index = Math.round(el.scrollLeft / el.clientWidth);
        if (carouselTarget.current !== null) {
          if (index === carouselTarget.current) carouselTarget.current = null;
          return;
        }
        show(index);
      }
    }, 120);
  }

  // Arrivals start at Mine; carousel selection is local to this mounted visit.
  useEffect(() => {
    if (mounted && viewport.current) viewport.current.scrollLeft = current * viewport.current.clientWidth;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // Number keys open the group or a library, except inside editable controls.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (document.querySelector(".sleazy-about")) return;
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey || !/^[0-9]$/.test(event.key)) return;
      const element=event.target instanceof Element?event.target:null;
      if(element?.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="combobox"],[role="slider"],[role="spinbutton"],[role="dialog"],[role="menu"]'))return;
      const lib = event.key === "0" ? {href:allHref(tastes[current])} : libs[Number(event.key) - 1];
      if (!lib) return;
      event.preventDefault();
      const target=new URL(lib.href);
      if(target.origin===location.origin)router.push(target.pathname+target.search);else location.href = lib.href;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [libs]);

  function flash(text: string) {
    setNote(text);
    setTimeout(() => setNote(n => (n === text ? "" : n)), 2500);
  }

  function startAdd() {
    if (libs.length >= MAX) return flash(`Max ${MAX} libraries. Delete one to add another.`);
    setLink("");
    setAddError("");
    setName("");
    setPreset(null);
    setRegistry(false);
    setAttempted(false);
    named.current = false;
    const listed = new Set(libs.map(lib => hostOf(lib.href)));
    const seen = new Set<string>();
    setSuggested(
      [...usedALot(), ...SUGGESTIONS]
        .filter(lib => !listed.has(hostOf(lib.href)) && !seen.has(hostOf(lib.href)) && seen.add(hostOf(lib.href)))
        .slice(0, 6),
    );
    void fetch(`${SLEAZY}/api/libraries`).then(response => {
      if (!response.ok) throw new Error("Catalog unavailable");
      return response.json();
    }).then(data => { if (Array.isArray(data.libraries)) setDirectory(mergeLibraryDirectory(data.libraries)); }).catch(() => {});
    dialog.current?.showModal();
  }

  // Shortly after the link stops changing, ask for its name.
  useEffect(() => {
    const href = toHref(link);
    setRegistry(false);
    if (!named.current) {
      setAttempted(false);
      setPreset(null);
    }
    if (!href) return;
    const known = findKnownLibrary(href);
    if (known) {
      if (!named.current) { setPreset(libraryLabel(known)); setName(""); }
      setRegistry(Boolean(known.galleryPath));
      setAttempted(true);
      setFinding(false);
      return;
    }
    let current = true;
    const timer = setTimeout(async () => {
      setFinding(true);
      try {
        const res = await fetch(`${API}?url=${encodeURIComponent(href)}`);
        const data = await res.json();
        if (!current) return;
        // The name arrives as a badge, and the cursor waits right after it: Enter keeps it.
        if (!named.current && data.name) {
          setPreset(data.name);
          setName("");
        }
        setRegistry(Boolean(data.registry || data.galleryPath));
      } catch {
        // No name found; it can still be typed.
      } finally {
        if (current) {
          setFinding(false);
          setAttempted(true);
        }
      }
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
      setFinding(false);
    };
  }, [link]);

  const [adding,setAdding]=useState(false);
  const [addError,setAddError]=useState("");
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!toHref(link) && results.length) { pickLibrary(results[0]); return; }
    const href = toHref(link);
    const chosen = name.trim() || preset;
    if (!href || !chosen) return;
    const known=findKnownLibrary(href);
    setAdding(true);setAddError("");
    try {
      let destination=known?.galleryPath ? SLEAZY+known.galleryPath : "";
      if (!destination) {
        const response=await fetch(`${SLEAZY}/api/imports`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:href,name:chosen})});
        const result=await response.json();if(!response.ok)throw new Error(result.error||"Could not start import");
        destination=SLEAZY+result.href;
      }
      if (!libs.some(lib=>lib.href===destination)) save([...libs,{name:chosen,href:destination}]);
      dialog.current?.close();onBrowse(false);
      const url=new URL(destination);if(url.origin===location.origin)router.push(url.pathname+url.search);else location.href=destination;
    } catch(error){setAddError(error instanceof Error?error.message:"Could not add library");}
    finally {setAdding(false);}
  }

  function browse(event: MouseEvent<HTMLAnchorElement>) {
    // Opening another tab should leave this sidebar exactly as it was.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    clearTimeout(pending.current);
    clearTimeout(settling.current);
    setKitInfoDismissed(true);
    try { sessionStorage.removeItem("sleazy-reopen"); } catch {}
    // A mouse selection arms dismissal, but keeps the list available until exit.
    if (event.detail > 0 && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      collapseOnLeave.current = true;
    } else {
      onBrowse(event.detail === 0);
    }
  }

  function move(from: number, to: number) {
    const next = [...libs];
    next.splice(to, 0, ...next.splice(from, 1));
    save(next);
  }

  return (
    <aside
      className="sleazy-sidebar"
      data-open={open || undefined}
      data-instant={instant || undefined}
      inert={!open}
      onPointerLeave={event => {
        if (event.pointerType === "mouse" && collapseOnLeave.current) {
          collapseOnLeave.current = false;
          onBrowse(false);
        }
      }}
      // While the rail is dragged, the sidebar sits wherever the pointer has pulled it.
      style={offset === null ? undefined : { transform: `translateX(${offset}px)`, transition: "none" }}
      // A click anywhere but an options menu closes that menu.
      onPointerDown={event => !(event.target as Element).closest(".sleazy-lib-options") && setMenu(null)}
    >
      {/* The header: the site's name, and "About ↗" streaming out on hover. Click for /about. */}
      <button type="button" className="sleazy-brand" aria-label={`About ${site}`} onClick={onAbout}>
        {site}
        {/* On hover "About" streams out letter by letter, ending in an arrow: this goes to another page. */}
        <span className="sleazy-brand-about" aria-hidden="true">
          {[..."About"].map((ch, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          ))}
          <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={2} style={{ "--i": 5 } as React.CSSProperties} />
        </span>
      </button>
      <div className="sleazy-taste-nav sleazy-group-parent" data-selected={allSelected || undefined}>
        <kbd className="sleazy-key" aria-label="Shortcut 0">0</kbd>
        <div className="sleazy-group-info-anchor" onKeyDown={event=>{if(event.key==="Escape"){setKitInfoDismissed(true);event.stopPropagation();}}}>
          <Link className="sleazy-group-badge" prefetch={true} aria-current={allSelected ? "page" : undefined} onClick={browse} href={allHref(tastes[current])} aria-label={`All ${tastes[current]?.name} components`}>
          <span className="sleazy-taste-name-window"><span ref={nameTrack} className="sleazy-taste-name-track">{tastes.map((taste, index) => <span key={taste.id} className="sleazy-taste-name" aria-hidden={index !== current}>{index === current && kitCopied ? <Stream key={kitAttempt.current} text="Copied group for AI"/> : index === current && kitCopyError ? <span role="alert">Could not copy. Retry</span> : taste.name}</span>)}</span></span>
          </Link>
          <HoverDetail detail="Copy taste kit for AI"><button type="button" className="sleazy-group-copy" aria-label={`Copy ${tastes[current]?.name} taste kit for AI`} onClick={copyKit}><HugeiconsIcon icon={kitCopied?Tick02Icon:Copy01Icon} size={14}/></button></HoverDetail>
          <HoverDetail detail="Group details"><button type="button" className="sleazy-group-more" aria-label={`Details for ${tastes[current]?.name} taste kit`} aria-expanded={!kitInfoDismissed} aria-controls="sleazy-kit-info" onClick={()=>setKitInfoDismissed(value=>!value)}><HugeiconsIcon icon={MoreHorizontalIcon} size={16}/></button></HoverDetail>
          <span id="sleazy-kit-info" role="region" aria-label="Taste kit details" className="sleazy-kit-info" data-dismissed={kitInfoDismissed || undefined}>
            <strong>{tastes[current]?.id === "emilkowalski" ? "Emil Kowalski" : tastes[current]?.name}</strong>
            <span>{tastes[current]?.id === "emilkowalski" ? "A kit inspired by Emil Kowalski’s interface work, including his Sonner and Vaul libraries." : tastes[current]?.id === "architect" ? "Textures, components, and loading details for building a complete interface." : tastes[current]?.id === "vercel" ? "A kit inspired by Vercel’s clean interfaces, with AI components and subtle motion." : "Your handpicked libraries, ready to copy as one taste kit for your agent."}</span>
            {tastes[current]?.id === "emilkowalski" ? <span className="sleazy-kit-affiliations"><span>Previously</span><span><SiLinear size={13} aria-hidden="true"/>Linear</span><span><SiVercel size={13} aria-hidden="true"/>Vercel</span></span> : null}
            <button type="button" className="sleazy-kit-delete" onClick={deleteKit} disabled={tastes.length<2}><HugeiconsIcon icon={Delete02Icon} size={14}/>Delete group</button>
          </span>
        </div>
        <HoverDetail detail="Previous group"><button type="button" aria-label="Previous taste" onClick={()=>go(current-1)}><HugeiconsIcon icon={ArrowLeft01Icon} size={14}/></button></HoverDetail>
        <HoverDetail detail="Next group"><button type="button" aria-label="Next taste" onClick={()=>go(current+1)}><HugeiconsIcon icon={ArrowRight01Icon} size={14}/></button></HoverDetail>
      </div>
      {deletedKit ? <div className="sleazy-kit-undo" role="status">Group removed.<button type="button" onClick={undoDeleteKit}>Undo</button></div> : null}
      {/* Tastes: a carousel of full-width panels, one list each. It snaps when swiped. */}
      <div className="sleazy-taste-viewport" ref={viewport} onPointerDown={() => { carouselTarget.current = null; }} onWheel={() => { carouselTarget.current = null; }} onScroll={settle}>
        <div className="sleazy-taste-track">
          {tastes.map((taste, t) => (
      <ul key={taste.id} className="sleazy-libs" inert={t !== current} aria-label={`${taste.name} libraries`}>
        {taste.libraries.map((lib, i) => {
          const known=libraryForLink(lib.href,SLEAZY);
          const label=known ? libraryLabel(known) : lib.name;
          return (
          <li
            key={`${lib.name}-${lib.href}`}
            draggable={!taste.locked}
            data-dragging={drag === i || undefined}
            data-selected={mounted && (isHere(lib.href, pathname) || (allSelected && t === current)) || undefined}
            onDragStart={event => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", lib.name);
              setDrag(i);
              setMenu(null);
            }}
            // Rows move live as you drag over them.
            onDragOver={event => {
              event.preventDefault();
              if (drag === null || drag === i) return;
              move(drag, i);
              setDrag(i);
            }}
            onDragEnd={() => setDrag(null)}
          >
            {/* Only the number is shown; the accessible label explains the shortcut. */}
            {i < 9 ? (
              <kbd className="sleazy-key" aria-label={`Shortcut ${shortcut(i)}`}>
                
                {shortcut(i)}
              </kbd>
            ) : null}
            <Link href={lib.href} onClick={browse} prefetch={t === current ? true : false} draggable={false} aria-current={mounted && isHere(lib.href, pathname) ? "page" : undefined}>
              {label}
            </Link>
            {taste.locked ? null : (
            <span className="sleazy-lib-options">
              <button
                type="button"
                aria-label={`Options for ${label}`}
                aria-haspopup="menu"
                aria-expanded={menu === i}
                onClick={() => setMenu(menu === i ? null : i)}
              >
                <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={2} />
              </button>
              {menu === i ? (
                <span className="sleazy-lib-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      save(libs.filter((_, j) => j !== i));
                      setMenu(null);
                    }}
                  >
                    <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={2} />
                    Delete
                  </button>
                </span>
              ) : null}
            </span>
            )}
            {known?.repo ? <HoverDetail detail={`Source: ${known.repo}`}><a className="sleazy-lib-source" href={`https://github.com/${known.repo}`} target="_blank" rel="noopener noreferrer" draggable={false} aria-label={`Source repository for ${label}`} ><HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.5} aria-hidden="true" /></a></HoverDetail> : null}
          </li>
        );})}
        {taste.locked ? null : (
          <li className="sleazy-lib-add">
            <button type="button" className="sleazy-lib-new" aria-label="Add library" title="Add library" onClick={startAdd}>
              <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </li>
        )}
      </ul>
          ))}
        </div>
      </div>

      {/* Add: paste a link, the name fills itself in and stays editable. A click on the backdrop closes it. */}
      <dialog ref={dialog} className="sleazy-dialog" aria-label="Add library" onClick={event => event.target === dialog.current && dialog.current.close()}>
        <form onSubmit={add}>
          {/* Fields in the search bar's style: a faint fill and an icon, no labels. */}
          <label className="sleazy-field">
            <HugeiconsIcon icon={Link01Icon} size={18} strokeWidth={2} aria-hidden="true" />
            <input value={link} onChange={event => { named.current = false; setName(""); setPreset(null); setLink(event.target.value); }} onKeyDown={event => {
              if (event.key === "ArrowDown") { event.preventDefault(); dialog.current?.querySelector<HTMLButtonElement>(".sleazy-suggest button")?.focus(); }
              if (event.key === "Enter" && !toHref(link) && results.length) { event.preventDefault(); pickLibrary(results[0]); }
            }} placeholder="Paste a link or search libraries" aria-label="Paste a link or search libraries" autoFocus />
          </label>
          {/* The suggested name is a badge. Delete removes it whole, and typing replaces it, since a
              rename usually starts over. Clicking it turns it back into plain text to tweak. */}
          {toHref(link) ? <label className="sleazy-field">
            <HugeiconsIcon icon={Tag01Icon} size={18} strokeWidth={2} aria-hidden="true" />
            {preset ? (
              <button
                type="button"
                className="sleazy-preset"
                title="Edit this name"
                onClick={() => {
                  named.current = true;
                  setName(preset);
                  setPreset(null);
                  nameInput.current?.focus();
                }}
              >
                <HugeiconsIcon icon={AiMagicIcon} size={12} strokeWidth={2} aria-hidden="true" />
                {preset}
              </button>
            ) : null}
            <input
              ref={nameInput}
              value={name}
              onChange={event => {
                named.current = true;
                setPreset(null);
                setName(event.target.value);
              }}
              onKeyDown={event => {
                if (preset && !name && (event.key === "Backspace" || event.key === "Delete")) {
                  event.preventDefault();
                  named.current = true;
                  setPreset(null);
                }
              }}
              disabled={!attempted}
              placeholder={preset ? "" : finding ? "Finding name…" : attempted ? "Name" : "Name fills in from the link"}
              aria-label={preset ? `Library name: ${preset}. Enter to keep, Delete to clear.` : "Library name"}
            />
          </label> : null}
          {toHref(link) && attempted ? (
            <p className="sleazy-dialog-hint">
              {registry ? "Components available in Sleazy." : "We’ll import this library in the background."}
            </p>
          ) : null}
          {addError ? <p role="alert" className="sleazy-dialog-hint">{addError}</p> : null}
          {/* Each action shows its key, as in Dia: Cancel esc, Save ⏎ (Enter on Windows). */}
          <div className="sleazy-actions">
            <button type="button" className="sleazy-btn" onClick={() => dialog.current?.close()}>
              Cancel <kbd>esc</kbd>
            </button>
            <button type="submit" className="sleazy-btn sleazy-btn-save" disabled={!toHref(link) || !(name.trim() || preset) || finding || adding}>
              {adding ? "Adding…" : "Add library"} <kbd>{isMac ? "⏎" : "Enter"}</kbd>
            </button>
          </div>
          {results.length ? (
            <div className="sleazy-suggest" data-search={Boolean(link.trim()) || undefined}>
              <p>{link.trim() ? "Matching libraries" : "Suggested"}</p>
              <ul>
                {results.map((lib, i) => (
                  <li key={lib.href} style={{ animationDelay: `${i * 45}ms` }}>
                    <button
                      type="button"
                      onClick={() => pickLibrary(lib)}
                    >
                      <span>{libraryForLink(lib.href,SLEAZY) ? libraryLabel(libraryForLink(lib.href,SLEAZY)!) : lib.name}</span>
                      <small>{lib.uses ? `You copied ${lib.uses}×` : hostOf(lib.href)}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : link.trim() && !toHref(link) ? <p className="sleazy-dialog-hint" role="status">No matching libraries. Paste a library URL to add it.</p> : null}
        </form>
      </dialog>

      {note ? (
        <p className="sleazy-note" role="status">
          {note}
        </p>
      ) : null}
    </aside>
  );
}
