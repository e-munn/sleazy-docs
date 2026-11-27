"use client";
import {HoverDetail} from "./hover-detail";
import {ModifierKey} from "./keyboard";
import { useCountArrival } from "./count-arrival";
import {arrange} from "./ranking";
import { storage } from "./storage";
import Link from "next/link";
import catalog from "./catalog.json";
import { searchItems } from "./search";
import { searchLibraries } from "./search-libraries";

import { CommandIcon, Copy01Icon, CursorMagicSelection03Icon, Search01Icon, SidebarLeftIcon, Tick02Icon } from "@hugeicons-pro/core-stroke-rounded";
import { HugeiconsIcon } from "@hugeicons/react";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Stream } from "./stream";
import { usePageShell } from "./page-shell";
export { PageShell } from "./page-shell";
import { haptic } from "./click";
import { copyCount } from "./popularity";
import { setting, Settings } from "./settings";
import { copyPayload, type CopyItem } from "./copy";
import { UserToast } from "./toast";
import { OrderMenu, useOrder, type Order } from "./order";
import { SIDEBAR, SLEAZY, Sidebar } from "./sidebar";
import { Sync, personalHistory, recordPersonalCopy } from "./sync";
import "./sleazy.css";

export type Item = CopyItem & { id?: string; name: string; preview?: ReactNode; category?: string };

// The search query, shared between the nav (which sets it) and the grid (which filters by it).
let query = "";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => (listeners.add(fn), () => listeners.delete(fn));
const setQuery = (q: string) => ((query = q), listeners.forEach(fn => fn()));
const useQuery = () => useSyncExternalStore(subscribe, () => query, () => "");

export function Nav({ name }: { name: string }) {
  // The sidebar slides in from the left; a click outside or Escape closes it, ⌘B toggles it.
  const [menu, setMenu] = useState(false);
  // Switching tastes from the keyboard can load another gallery; the sidebar reopens there.
  useEffect(() => {
    try {if (sessionStorage.getItem("sleazy-reopen")) {
      sessionStorage.removeItem("sleazy-reopen");
      setMenu(true);
    }} catch {}
  }, []);
  // Opened or closed with ⌘B: no slide, since keyboard shortcuts shouldn't animate.
  const [instant, setInstant] = useState(false);
  const side = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (document.querySelector(".sleazy-about")) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== "b") return;
      event.preventDefault();
      setInstant(true);
      setMenu(m => !m);
    };
    window.addEventListener("keydown", toggle);
    return () => window.removeEventListener("keydown", toggle);
  }, []);

  const { openAbout, portal } = usePageShell();

  // Portals need <body>, which only exists in the browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Pointer exit dismisses only after a library selection; otherwise the sidebar stays open.

  // The rail can also be dragged: the sidebar follows the pointer, then settles
  // open or closed by which half it was let go in. A press without a drag is a click.
  const [offset, setOffset] = useState<number | null>(null);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const slide = (dx: number) => Math.max(-SIDEBAR, Math.min(0, (menu ? 0 : -SIDEBAR) + dx));
  useEffect(() => {
    if (!menu) return;
    // The sidebar and settings are portaled to <body>, so they're matched by class, not by containment.
    const outside = (event: PointerEvent) =>
      !(event.target as Element).closest?.(".sleazy-nav-start, .sleazy-rail, .sleazy-sidebar, .sleazy-settings, .sleazy-dialog, .sleazy-about, .sleazy-about-frame") && setMenu(false);
    // Escape inside an open dialog closes only the dialog.
    const escape = (event: KeyboardEvent) => event.key === "Escape" && !document.querySelector("dialog[open], .sleazy-about") && setMenu(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);

  // Focus search on load, when the page is shown from the back/forward cache,
  // and whenever the tab or window is returned to.
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const focus = () => search.current?.focus();
    const onVisible = () => document.visibilityState === "visible" && focus();
    focus();
    window.addEventListener("pageshow", focus);
    window.addEventListener("focus", focus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("pageshow", focus);
      window.removeEventListener("focus", focus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return (
    <nav
      className="sleazy-nav"
      // A click anywhere on the bar focuses search, unless it lands on a link, button or the settings menu.
      onClick={event => {
        if (!(event.target as Element).closest("a, button, [role=menu], .sleazy-sidebar, .sleazy-settings")) search.current?.focus();
      }}
    >
      <span className="sleazy-nav-start" ref={side}>

        {/* Rendered at the top of <body>: inside the sticky nav, their background blur can't see the page.
            The rail, the sidebar, the settings (the gear alone when closed, gear and label when open),
            the first-save toast, and /about when opened from here. */}
        {mounted && portal
          ? createPortal(
              <>
            {/* A full-height rail down the left edge, icon in the middle: click or drag it. */}
            <button
              type="button"
              className="sleazy-rail"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => {
                setInstant(false);
                if (dragged.current) dragged.current = false;
                else setMenu(!menu);
              }}
              onPointerDown={event => {
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, moved: false };
            setInstant(false);
              }}
              onPointerMove={event => {
                const d = drag.current;
                if (!d) return;
                if (Math.abs(event.clientX - d.x) > 4) d.moved = true;
                if (d.moved) setOffset(slide(event.clientX - d.x));
              }}
              onPointerUp={event => {
                const d = drag.current;
                drag.current = null;
                if (!d?.moved) return;
                dragged.current = true;
                setMenu(slide(event.clientX - d.x) > -SIDEBAR / 2);
                setOffset(null);
              }}
              onPointerCancel={() => {
                drag.current = null;
                setOffset(null);
              }}
            >
              <HugeiconsIcon icon={SidebarLeftIcon} size={22} strokeWidth={2} />
              {/* A quick custom tooltip in place of the browser's slow one: the label and its key. */}
              <span className="sleazy-tip" aria-hidden="true">
                Menu
                <kbd>
                  <ModifierKey size={11}/>B
                </kbd>
              </span>
            </button>
                <Sidebar open={menu} offset={offset} instant={instant} site={name} onAbout={openAbout} onBrowse={keyboard => { setInstant(keyboard); setMenu(false); setOffset(null); }} />
                <Settings expanded={menu} instant={instant} />
                <UserToast />
                <Sync />
              </>,
              portal,
            )
          : null}
      </span>
      <label className="sleazy-search">
        <HugeiconsIcon icon={Search01Icon} size={20} strokeWidth={2} aria-hidden="true" />
        <input
          type="search"
          placeholder=" "
          ref={search}
          aria-label="Search components"
          autoFocus
          value={useQuery()}
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Escape") setQuery("");
            // ↓ moves from search into the grid, onto the first card.
            if (event.key === "ArrowDown" && !event.metaKey && !event.altKey) {
              const first = document.querySelector<HTMLElement>(".sleazy-tile");
              if (first) {
                event.preventDefault();
                first.focus();
              }
            }
          }}
        />
      </label>
      <OrderMenu />
    </nav>
  );
}

// Click a tile to copy its source.
export function Grid({ items: supplied, libraryId, libraryName, includedLibraries }: { items: Item[]; libraryId: string; libraryName?: string; includedLibraries?: string[] }) {
  const items = useMemo(() => supplied.map(item => ({...item,id:item.id || `${libraryId}/${item.name}`})), [supplied,libraryId]);
  const [breakdown,setBreakdown]=useState<Record<string,{visitor:number;agent:number}>>({});
  const [counts,setCounts] = useState<Record<string,number>|null>(null);
  const [rankingCounts,setRankingCounts]=useState<Record<string,number>|null>(null);
  const countRevision = useRef(0);
  const gridRef = useRef<HTMLElement>(null);
  useCountArrival(gridRef, counts !== null);
  useEffect(()=>{
    let active=true;
    let ranked=false;
    setRankingCounts(null);
    const load=async()=>{
      const revision=countRevision.current;
      try {
        const combined:Record<string,number>={};const parts:Record<string,{visitor:number;agent:number}>={};
        for(let start=0;start<items.length;start+=100) {
          const query=new URLSearchParams();items.slice(start,start+100).forEach(item=>query.append("id",item.id));
          const response=await fetch(`${SLEAZY}/api/copies?${query}`,{credentials:"include",cache:"no-store"});
          if(!response.ok)return;
          const result=await response.json();Object.assign(combined,result.counts);Object.assign(parts,result.breakdown||{});
        }
        if(active && revision===countRevision.current){setCounts(combined);setBreakdown(parts);if(!ranked){ranked=true;setRankingCounts(combined);}}
      } catch {}
    };
    const queued=(event:Event)=>{const {componentId}=(event as CustomEvent).detail;countRevision.current++;setCounts(previous=>previous?{...previous,[componentId]:(previous[componentId]??0)+1}:previous);};
    const confirmed=(event:Event)=>{const {componentId,copies,pending}=(event as CustomEvent).detail;countRevision.current++;setCounts(previous=>previous?{...previous,[componentId]:copies+pending}:previous);};
    void load();window.addEventListener("sleazy-counts-updated",load);
    window.addEventListener("sleazy-copy-queued",queued);window.addEventListener("sleazy-copy-confirmed",confirmed);
    return()=>{active=false;window.removeEventListener("sleazy-counts-updated",load);window.removeEventListener("sleazy-copy-queued",queued);window.removeEventListener("sleazy-copy-confirmed",confirmed);};
  },[items]);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyLabel, setCopyLabel] = useState("");
  const [showCopyHint, setShowCopyHint] = useState(false);
  useEffect(() => {
    const read = () => setShowCopyHint(storage.getItem("sleazy-card-copy-learned") !== "1");
    read();
    window.addEventListener("sleazy-local-change", read);
    return () => window.removeEventListener("sleazy-local-change", read);
  }, []);
  const [copyError, setCopyError] = useState<string | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const copyAttempt = useRef(0);
  useEffect(() => () => clearTimeout(copyTimer.current), []);
  // After a copy the card drops its hover look until the pointer leaves it.
  const [spent, setSpent] = useState<string | null>(null);
  const q = useQuery().trim().toLowerCase();
  useEffect(() => {
    const initial = new URLSearchParams(location.search).get("q");
    if (initial !== null) setQuery(initial);
  }, [libraryId]);
  const [expandedQuery, setExpandedQuery] = useState("");
  useEffect(() => {
    setExpandedQuery("");
    if (!q) return;
    const timer = setTimeout(() => setExpandedQuery(q), 350);
    return () => clearTimeout(timer);
  }, [q, libraryId]);
  const otherGroups = useMemo(() => {
    if (!q || expandedQuery !== q) return [];
    const matches = searchItems(catalog.filter(item => item.library !== libraryId && !includedLibraries?.includes(item.library) && searchLibraries[item.library]), q);
    const groups = new Map<string, typeof matches>();
    for (const item of matches) groups.set(item.library, [...(groups.get(item.library) || []), item]);
    return [...groups];
  }, [q, expandedQuery, libraryId, includedLibraries]);
  const mode = useOrder();
  // This person's copies, read once on load so cards don't jump under the cursor after a copy.
  const [history, setHistory] = useState<Record<string, number>>({});
  const [ai, setAi] = useState<string[] | null>(null);
  useEffect(() => {
    const read=()=>{const history=personalHistory();setHistory(Object.fromEntries(items.map(item=>[item.id,history[item.id]||0])));};
    read();window.addEventListener("sleazy-synced",read);return()=>window.removeEventListener("sleazy-synced",read);
  }, [items]);

  // Auto with some history: ask the AI for a personal order (cached until the history changes).
  useEffect(() => {
    setAi(null);
    if (mode !== "auto" || Object.values(history).reduce((a,b)=>a+b,0)<5 || Object.values(history).filter(count=>count>0).length<2) return;
    const cacheKey = `sleazy-auto:v2:${libraryId}:${items.map(item=>item.id).join(",")}`;
    const signature = JSON.stringify(history);
    try {
      const cached = JSON.parse(storage.getItem(cacheKey) ?? "null");
      if (cached?.retryAt && new Date(cached.retryAt).getTime()>Date.now()) return setAi(cached.order);
    } catch {}
    let current = true;
    const controller=new AbortController();
    const timer=setTimeout(()=>void fetch(AUTO_API, { method: "POST", credentials:"include", signal:controller.signal, body: JSON.stringify({ names: items.map(item => item.id) }) })
      .then(res => res.json())
      .then(({ order, retryAt }) => {
        if (!current) return;
        const valid=Array.isArray(order)?order.filter(id=>items.some(item=>item.id===id)):null;
        storage.setItem(cacheKey, JSON.stringify({ signature, order:valid, retryAt:retryAt || new Date(Date.now()+86400000).toISOString() }));
        setAi(valid);
      })
      .catch(() => {if(current)storage.setItem(cacheKey,JSON.stringify({order:null,retryAt:new Date(Date.now()+3600000).toISOString()}));}),600);
    return () => {
      current = false;clearTimeout(timer);controller.abort();
    };
  }, [mode, history, items]);

  const shown = q ? searchItems(items, q) : arrange(items, mode, history, ai, rankingCounts);
  // Category order draws a simple labeled separator where each group starts.
  const grouped = !q && mode === "category";

  async function copy(item: Item, wholeCard = false) {
    haptic(); // Before the await: haptics only fire inside the click itself.
    const attempt = ++copyAttempt.current;
    const payload = copyPayload(item, setting("copy"));
    try {
      await navigator.clipboard.writeText(payload.text);
    } catch {
      if (attempt === copyAttempt.current) setCopyError("Could not copy. Check clipboard permissions and try again.");
      return;
    }
    if (wholeCard) storage.setItem("sleazy-card-copy-learned", "1");
    recordPersonalCopy(item.id!, setting("copy"));
    if (attempt !== copyAttempt.current) return;
    setCopyError(null);
    setCopyLabel(payload.label);
    setCopied(item.id!);
    setSpent(item.id!);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(null), 1600);
  }

  return (
    <main ref={gridRef} className="sleazy-grid" onKeyDown={moveFocus}>
      <h1 className="sleazy-sep sleazy-library-sep">{libraryName || searchLibraries[libraryId]?.name || libraryId.replace(/^registry\./, "")}</h1>
      {q && !shown.length ? <p className="sleazy-search-empty">No matches in this library for “{q}”.</p> : null}
      {copyError ? <p role="alert" className="sleazy-copy-error">{copyError}</p> : null}
      {shown.map((item, i) => (
        <Fragment key={item.id}>
        {grouped && item.category !== shown[i - 1]?.category ? (
          <h2 className="sleazy-sep">{item.category ?? "Other"}</h2>
        ) : null}
        <div className="sleazy-item">
          <div
            role="button"
            aria-label={`Copy ${item.name}`}
            tabIndex={0}
            className="sleazy-tile"
            data-copy-hint={showCopyHint || undefined}
            data-copied={copied === item.id || undefined}
            data-spent={spent === item.id || undefined}
            onPointerLeave={() => setSpent(s => (s === item.id ? null : s))}
            onClick={event => {
              const target = event.target as Element;
              void copy(item, !target.closest(".sleazy-copy-icons"));
            }}
            onKeyDown={event => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                copy(item, true);
              }
            }}
          >
            <Fit>{item.preview ?? <div className="sleazy-fake" />}</Fit>
            <div className="sleazy-overlay" aria-hidden="true" />
            {/* On copy: a green blur over the preview. */}
            <div className="sleazy-done" aria-hidden="true" />
            {/* Copy icon top left on hover; on copy it morphs into a green check and the label streams out beside it. */}
            <span className="sleazy-copy">
              <span className="sleazy-copy-icons" aria-hidden="true">
                <HugeiconsIcon icon={Copy01Icon} size={16} strokeWidth={2} className="sleazy-copy-icon" />
                <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2.5} className="sleazy-check-icon" />
              </span>
              {copied === item.id ? <Stream key={copyAttempt.current} text={copyLabel} /> : showCopyHint ? <span className="sleazy-copy-hint" aria-hidden="true">Click anywhere to copy</span> : null}
            </span>
          </div>
          <div className="sleazy-meta">
            <span>{item.name}{libraryId === "all" ? <small className="sleazy-item-library">{searchLibraries[item.id!.split("/")[0]]?.name}</small> : null}</span>
            <HoverDetail detail={counts ? `Total copies: ${counts[item.id!]??0} · Your copies: ${personalHistory()[item.id!]??0}` : "Copy count unavailable"}><span className="sleazy-icons" tabIndex={0}>
              {counts ? <small className="sleazy-activity-label">Copies</small> : null}
              <CopyCount value={counts ? counts[item.id!]??0 : null}/>
              <HugeiconsIcon icon={CursorMagicSelection03Icon} size={13} strokeWidth={2} aria-hidden="true" />
            </span></HoverDetail>
          </div>
        </div>
        </Fragment>
      ))}
      {otherGroups.map(([id, matches]) => <Fragment key={id}>
        <h2 className="sleazy-sep sleazy-library-sep"><HugeiconsIcon icon={Search01Icon} size={14} aria-hidden="true"/><span>From other library · {searchLibraries[id].name}</span></h2>
        {matches.map(item => <Link key={item.id} className="sleazy-search-result" href={`${searchLibraries[id].url}?q=${encodeURIComponent(item.name)}`} onClick={() => setQuery(item.name)}>
          <span>{item.name}</span><span className="sleazy-search-result-action">Open component ↗</span>
        </Link>)}
      </Fragment>)}
      {q ? <p className="sleazy-search-status" data-empty={expandedQuery === q && !otherGroups.length || undefined} role="status">{expandedQuery !== q ? "Searching other libraries…" : otherGroups.length ? `${otherGroups.reduce((total, [, matches]) => total + matches.length, 0)} matches in other libraries` : "No matches in other libraries."}</p> : null}
    </main>
  );
}

function CopyCount({value}:{value:number|null}) {
  const element=useRef<HTMLSpanElement>(null);
  const previous=useRef(value);
  useEffect(()=>{
    const changed=previous.current!==null && value!==null && value!==previous.current;
    previous.current=value;
    if(!changed || !element.current || matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const animation=element.current.animate([{opacity:0,transform:"translateY(35%)"},{opacity:1,transform:"translateY(0)"}],{duration:180,easing:"cubic-bezier(0.23, 1, 0.32, 1)"});
    return()=>animation.cancel();
  },[value]);
  return <span style={{display:"inline-block",overflow:"hidden",verticalAlign:"bottom"}}><span ref={element} className="sleazy-count-value" style={{display:"inline-block",fontVariantNumeric:"tabular-nums"}}>{value===null?"—":new Intl.NumberFormat(undefined,{notation:"compact",maximumFractionDigits:1}).format(value)}</span></span>;
}

// Arrow keys move between cards by where they sit on screen, so rows stay rows even with category
// separators in between. ↑ from the top row goes back to search. Enter on a card copies it.
function moveFocus(event: React.KeyboardEvent<HTMLElement>) {
  if (event.metaKey || event.ctrlKey || event.altKey || !event.key.startsWith("Arrow")) return;
  const tiles = [...event.currentTarget.querySelectorAll<HTMLElement>(".sleazy-tile")];
  const at = tiles.indexOf(document.activeElement as HTMLElement);
  if (at < 0) return;
  event.preventDefault();
  if (event.key === "ArrowLeft") return tiles[at - 1]?.focus();
  if (event.key === "ArrowRight") return tiles[at + 1]?.focus();
  const here = tiles[at].getBoundingClientRect();
  const x = here.left + here.width / 2;
  const down = event.key === "ArrowDown";
  const row = tiles.filter(t => {
    const r = t.getBoundingClientRect();
    return down ? r.top > here.bottom - 1 : r.bottom < here.top + 1;
  });
  if (!row.length) {
    if (!down) document.querySelector<HTMLInputElement>(".sleazy-search input")?.focus();
    return;
  }
  // The nearest row, then the card in it closest to straight above or below.
  const edge = down ? Math.min(...row.map(t => t.getBoundingClientRect().top)) : Math.max(...row.map(t => t.getBoundingClientRect().bottom));
  const line = row.filter(t => Math.abs((down ? t.getBoundingClientRect().top : t.getBoundingClientRect().bottom) - edge) < 2);
  const centre = (t: HTMLElement) => Math.abs(t.getBoundingClientRect().left + t.getBoundingClientRect().width / 2 - x);
  line.sort((a, b) => centre(a) - centre(b))[0].focus();
}

// Sleazy Docs' AI ordering endpoint, reachable from every local site.
const AUTO_API = `${SLEAZY}/api/auto-order`;

// The grid's order when not searching.
// Popular: curated seed counts until analytics exists. Auto: the AI's personal order when it has one,
// otherwise this person's most copied first, then popular.
// Scales a preview down (never up) until it fits inside the card, centered.
// Offsets are rounded to whole pixels, and there is no transform at full size,
// so fine detail (like 1px lines) never lands between pixels.
function Fit({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const preview = inner.current;
    const card = outer.current?.closest(".sleazy-tile");
    if (!preview || !card) return;
    const replay = (event: Event) => {
      if ((event as PointerEvent).pointerType !== "mouse" || setting("animation") === "static" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (const animation of preview.getAnimations({ subtree: true })) {
        animation.effect?.updateTiming({ iterations: 1 });
        animation.currentTime = 0;
        animation.play();
      }
    };
    card.addEventListener("pointerenter", replay);
    return () => card.removeEventListener("pointerenter", replay);
  }, []);
  // Until measured (server render), center with CSS; then switch to whole-pixel offsets.
  const [box, setBox] = useState<{ scale: number; x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const o = outer.current!;
    const i = inner.current!;
    const fit = () => {
      const scale = Math.min(1, o.clientWidth / i.offsetWidth, o.clientHeight / i.offsetHeight);
      const x = Math.round((o.clientWidth - i.offsetWidth * scale) / 2);
      const y = Math.round((o.clientHeight - i.offsetHeight * scale) / 2);
      setBox(b => (b && b.scale === scale && b.x === x && b.y === y ? b : { scale, x, y }));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(o);
    observer.observe(i);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="sleazy-preview">
      <div
        ref={inner}
        className="sleazy-fit"
        style={
          box
            ? { left: box.x, top: box.y, transform: box.scale < 1 ? `scale(${box.scale})` : undefined }
            : { left: "50%", top: "50%", transform: "translate(-50%, -50%)" }
        }
      >
        {children}
      </div>
    </div>
  );
}
