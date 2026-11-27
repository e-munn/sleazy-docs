"use client";

import {
  ArrowTurnBackwardIcon, MousePointerClickIcon, McpServerIcon, ListOrderedIcon,
  Cancel01Icon,
  CursorMagicSelection03Icon, Copy01Icon, SourceCodeIcon, CommandLineIcon,
  FolderLibraryIcon, BookOpen01Icon, Link01Icon, AiBrain01Icon,
  Clock01Icon, ChartIncreaseIcon, StarIcon, ArrowUpDownIcon,
} from "@hugeicons-pro/core-stroke-rounded";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";
// Licensed React Bits Pro component: used here as a backdrop only, never offered as a copyable card.
import SpectralTiles from "../components/react-bits/spectral-tiles";

// /about: a short landing page that scrolls, with the screen the person came from shrunk into a
// frame on the right. Internal opens retain the original mounted page in PageShell.
// Direct visits have no prior screen, so only those use a fresh iframe preview.

// Three candidate positioning themes; see README before expanding the marketing copy.
const TAGS = [
  { label: "One-click copy", icon: MousePointerClickIcon },
  { label: "Taste kits", icon: McpServerIcon },
  { label: "Intelligently sorted", icon: ListOrderedIcon },
];

// The three that matter most, told a little more fully further down.
const FEATURES = [
  {
    title: "One click.",
    text: "Designed for minimum travel.",
    icons: [
      { icon: CursorMagicSelection03Icon, label: "One-click selection" },
      { icon: Copy01Icon, label: "Copy" },
      { icon: SourceCodeIcon, label: "Source code" },
      { icon: CommandLineIcon, label: "Install commands" },
    ],
  },
  {
    title: "Build a taste kit.",
    text: "Pick your libraries. Give your agent the kit.",
    icons: [
      { icon: FolderLibraryIcon, label: "Component libraries" },
      { icon: BookOpen01Icon, label: "Documentation" },
      { icon: Link01Icon, label: "Connected sources" },
      { icon: AiBrain01Icon, label: "Agent context" },
    ],
  },
  {
    title: "Intelligently sorted.",
    text: "Sorted for you by what you use and what’s popular.",
    icons: [
      { icon: Clock01Icon, label: "Usage history" },
      { icon: ChartIncreaseIcon, label: "Frequency" },
      { icon: StarIcon, label: "Popularity" },
      { icon: ArrowUpDownIcon, label: "Personalized order" },
    ],
  },
];

export function About({ from, onClose, embedded = false, landing = false, previewHref, kitName }: { from: string; onClose: () => void; embedded?: boolean; landing?: boolean; previewHref?: string; kitName?: string|null }) {
  const [view, setView] = useState({ width: 1440, height: 900 });
  const scroller = useRef<HTMLDivElement>(null);
  const [returning, setReturning] = useState(false);
  const visitRecorded = useRef(false);
  const [activeFeature, setActiveFeature] = useState<number | null>(null);
  useEffect(() => {
    if (visitRecorded.current) return;
    visitRecorded.current = true;
    try {
      setReturning(localStorage.getItem("sleazy-about-visited") === "1");
      localStorage.setItem("sleazy-about-visited", "1");
    } catch {}
  }, []);
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      const sections = Array.from(root.querySelectorAll<HTMLElement>(".sleazy-feature"));
      const line = root.getBoundingClientRect().top + root.clientHeight * .45;
      let active: number | null = null;
      sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= line) active = index;
      });
      if (root.scrollTop > 0 && root.scrollTop + root.clientHeight >= root.scrollHeight - 2) active = sections.length - 1;
      setActiveFeature(active);
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    update();
    root.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { cancelAnimationFrame(frame); root.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, []);
  const visitFeature = (index: number) => {
    scroller.current?.querySelector(`#about-feature-${index}`)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
  };
  const frameRef = useRef<HTMLButtonElement>(null);
  const opening = useRef(false);
  const openPage = async () => {
    if (opening.current) return;
    if (!landing || matchMedia('(prefers-reduced-motion: reduce)').matches) { onClose(); return; }
    const frameElement = frameRef.current;
    if (!frameElement || !frameElement.getClientRects().length) { onClose(); return; }
    opening.current = true;
    const rect = frameElement.getBoundingClientRect();
    scroller.current?.setAttribute('data-opening', 'true');
    const timing = {duration: 420, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' as const};
    const expansion = frameElement.animate([
      {left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, transform: 'none', borderRadius: '12px'},
      {left: '0px', top: '0px', width: `${window.innerWidth}px`, height: `${window.innerHeight}px`, transform: 'none', borderRadius: '0px'},
    ], timing);
    preview.current?.animate([
      {transform: `scale(${rect.width / view.width})`},
      {transform: 'scale(1)'},
    ], timing);
    try { await expansion.finished; } catch {}
    onClose();
  };
  // Light or dark, as the settings menu set it on <html>. Watched, since System can flip live.
  const [light, setLight] = useState(landing);
  const preview = useRef<HTMLIFrameElement>(null);
  const syncPreviewTheme = () => {
    const root=preview.current?.contentDocument?.documentElement;
    if(root){root.classList.toggle("light",light);root.classList.toggle("dark",!light);}
  };
  useEffect(syncPreviewTheme,[light]);
  useEffect(() => {
    const read = () => setLight(document.documentElement.classList.contains("light"));
    read();
    const watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("sleazy-theme-applied",read);
    return () => {watch.disconnect();window.removeEventListener("sleazy-theme-applied",read);};
  }, []);

  useEffect(() => {
    const measure = () => setView({ width: window.innerWidth, height: window.innerHeight });
    measure();
    window.addEventListener("resize", measure);
    const escape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", escape);
    };
  }, [onClose]);

  // Features fade up as they scroll into view.
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const sight = new IntersectionObserver(
      entries => entries.forEach(entry => entry.isIntersecting && entry.target.setAttribute("data-shown", "")),
      { root, threshold: 0.35 },
    );
    root.querySelectorAll(".sleazy-feature").forEach(el => sight.observe(el));
    return () => sight.disconnect();
  }, []);

  // The frame keeps the screen's proportions.
  const frame = Math.min(640, view.width * 0.42);
  const scale = frame / view.width;

  return (
    <div ref={scroller} className="sleazy-about" role={embedded ? undefined : "dialog"} aria-modal={embedded ? undefined : true} aria-label={embedded ? undefined : "About Sleazy Docs"}>
      {/* Backdrop: frosted tiles lit from below in warm amber, on black or white to match the theme.
          Stays put while the copy scrolls. */}
      <div className="sleazy-about-bg" aria-hidden="true">
        <SpectralTiles
          color="#B86A22"
          glowColor="#FFEBD1"
          backgroundColor={light ? "#FFFFFF" : "#000000"}
          tilt={90}
          zoom={0.95}
          lightSize={0.8}
          frost={0.6}
          angle={0}
          thickness={0.215}
          density={1}
          lightIntensity={1.6}
          edgeGlow={0}
          rim={0.2}
          grain={0.33}
          fog={1}
          speed={1.6}
          lean={0.35}
        />
      </div>
      <button type="button" className="sleazy-about-close" aria-label="Close" onClick={openPage}>
        <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} />
      </button>

      <div className="sleazy-about-copy">
        <section className="sleazy-about-hero">
          <h1>Sleazy Docs</h1>
          <p className="sleazy-about-lead">Component organizer for 2027.</p>
          <nav aria-label="About sections"><ul className="sleazy-about-tags" style={{ "--about-preview-half-height": `${view.height * scale / 2}px` } as React.CSSProperties}>
            {TAGS.map((tag, i) => (
              <li key={tag.label} style={{ "--i": i } as React.CSSProperties}>
                <button type="button" aria-controls={`about-feature-${i}`} aria-current={activeFeature === i ? "location" : undefined} onClick={() => visitFeature(i)}><span className="sleazy-about-icon" aria-hidden="true"><HugeiconsIcon icon={tag.icon} size={16} strokeWidth={2} /></span>
                {tag.label}</button>
              </li>
            ))}
          </ul></nav>
          <div className="sleazy-about-entry">
            {kitName ? <p>A component kit picked for you: {kitName}.</p> : null}
            <button type="button" onClick={openPage}>{kitName ? "Open your kit" : returning || !landing ? "Enter" : "Explore components"}<span aria-hidden="true">↗</span></button>
          </div>
        </section>
        {FEATURES.map((feature, index) => (
          <section key={feature.title} id={`about-feature-${index}`} className="sleazy-feature">
            <h2>{feature.title}</h2>
            <p>{feature.text}</p>
            <ul className="sleazy-feature-icons" aria-label="Feature details">
              {feature.icons.map(({ icon, label }) => (
                <li key={label} title={label}>
                  <span className="sleazy-about-icon" aria-hidden="true"><HugeiconsIcon icon={icon} size={17} strokeWidth={2} /></span>
                  <span className="sr-only">{label}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* The screen they came from. Hovering says so; clicking goes back. */}
      {!embedded ? <button type="button" ref={frameRef} className="sleazy-about-frame" style={{ width: frame, height: view.height * scale }} onClick={openPage} aria-label={landing ? "Explore components" : "Return to page"}>
        <iframe ref={preview} onLoad={syncPreviewTheme} src={previewHref || from} title={landing ? "Your component kit preview" : "Sleazy, as you left it"} tabIndex={-1} inert style={{ width: view.width, height: view.height, transform: `scale(${scale})` }} />
        <span className="sleazy-about-return" aria-hidden="true">
          <HugeiconsIcon icon={ArrowTurnBackwardIcon} size={18} strokeWidth={2} />
          {landing ? "Explore components" : "Return to page"}
        </span>
      </button> : null}
    </div>
  );
}
