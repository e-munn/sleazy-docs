"use client";
import {HoverDetail} from "./hover-detail";
import { storage } from "./storage";

import {
  AiMagicIcon,
  CommandLineIcon,
  ComputerIcon,
  GridTableIcon,
  LayoutGridIcon,
  Moon02Icon,
  Settings01Icon,
  SourceCodeIcon,
  SquareIcon,
  Sun03Icon,
  Tick02Icon, PlayIcon, PauseIcon,
} from "@hugeicons-pro/core-stroke-rounded";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";
import { AccountLink } from "./account";
import { remember } from "./identity";
import { copyPayload, type CopyItem } from "./copy";

// Settings live in localStorage, so they stick in this browser and are read at the moment they're used.
const OPTIONS = {
  theme: { label: "Theme", choices: { light: "Light", dark: "Dark", system: "System" }, fallback: "system" },
  animation: { label: "Card animations", choices: { static: "Static", animated: "Animated" }, fallback: "animated" },
  size: { label: "Card size", choices: { small: "Small", medium: "Medium", large: "Large" }, fallback: "medium" },
  copy: { label: "Copy as", choices: { code: "Code", install: "Install command", prompt: "Prompt for AI" }, fallback: "prompt" },
} as const;

type Key = keyof typeof OPTIONS;

// Each choice's icon in the menu.
const ICONS: Record<string, typeof Tick02Icon> = {
  static: PauseIcon, animated: PlayIcon,
  system: ComputerIcon,
  light: Sun03Icon,
  dark: Moon02Icon,
  code: SourceCodeIcon,
  install: CommandLineIcon,
  prompt: AiMagicIcon,
  // Fewer, bigger cells as the cards grow: 3×3, 2×2, one.
  small: GridTableIcon,
  medium: LayoutGridIcon,
  large: SquareIcon,
};
const CARD_WIDTH = { small: "220px", medium: "300px", large: "400px" } as Record<string, string>;

export function setting(key: Key): string {
  const value = storage.getItem(`sleazy-${key}`);
  return value && value in OPTIONS[key].choices ? value : OPTIONS[key].fallback;
}

// Light or dark on <html>. System follows the OS, and keeps following it while the page is open.
const dark = () => window.matchMedia("(prefers-color-scheme: dark)");
export function applyTheme() {
  if (document.documentElement.dataset.aboutIntro) return;
  const theme = setting("theme");
  const resolved = theme === "system" ? (dark().matches ? "dark" : "light") : theme;
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.classList.toggle("light", resolved === "light");
}

function applySize() {
  document.documentElement.style.setProperty("--sleazy-card", CARD_WIDTH[setting("size")]);
}

export function Settings({ expanded, instant }: { expanded: boolean; instant?: boolean }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<Key, string>>({ theme: OPTIONS.theme.fallback, copy: OPTIONS.copy.fallback, size: OPTIONS.size.fallback, animation: OPTIONS.animation.fallback });
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const restore = () => {
      setValues({ theme: setting("theme"), copy: setting("copy"), size: setting("size"), animation: setting("animation") });
      applySize(); applyTheme();
      document.documentElement.dataset.previewAnimation=setting("animation");
    };
    restore();
    window.addEventListener("sleazy-synced", restore);
    const media = dark();
    media.addEventListener("change", applyTheme);
    return () => {media.removeEventListener("change", applyTheme);window.removeEventListener("sleazy-synced", restore);};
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

  function choose(key: Key, value: string) {
    storage.setItem(`sleazy-${key}`, value);
    remember();
    setValues(v => ({ ...v, [key]: value }));
    if (key === "size") applySize();
    if (key === "theme") applyTheme();
    if (key === "animation") document.documentElement.dataset.previewAnimation=value;
  }

  return (
    <span ref={root} className="sleazy-settings" data-expanded={expanded || undefined} data-instant={instant || undefined}>
      <button type="button" aria-label="Settings" title="Settings" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        <HugeiconsIcon icon={Settings01Icon} size={18} strokeWidth={2} />
        <span className="sleazy-settings-label" aria-hidden="true">Settings</span>
      </button>
      {open ? (
        <div className="sleazy-menu" role="dialog" aria-label="Display settings">
          {(Object.keys(OPTIONS) as Key[]).map(key => (
            <div key={key} className={`sleazy-setting-row${key === "copy" ? "" : " sleazy-setting-inline"}`}>
              <p id={`setting-${key}`}>{OPTIONS[key].label}</p>
              <div className={key === "copy" ? "sleazy-copy-options" : "sleazy-segments"} role="radiogroup" aria-labelledby={`setting-${key}`}>
                {Object.entries(OPTIONS[key].choices).map(([value,label])=>(
                  <HoverDetail key={value} detail={label}><button type="button" role="radio" aria-checked={values[key]===value} aria-label={label}
                    tabIndex={values[key]===value?0:-1}
                    onKeyDown={event=>{
                      if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(event.key))return;
                      event.preventDefault();const choices=Object.keys(OPTIONS[key].choices);const index=choices.indexOf(value);
                      const next=event.key==="Home"?0:event.key==="End"?choices.length-1:(index+(["ArrowRight","ArrowDown"].includes(event.key)?1:-1)+choices.length)%choices.length;
                      choose(key,choices[next]);(event.currentTarget.parentElement?.children[next] as HTMLButtonElement)?.focus();
                    }} onClick={()=>choose(key,value)}>
                    {key==="size" ? <span>{value[0].toUpperCase()}</span> : <HugeiconsIcon icon={ICONS[value]} size={16} strokeWidth={1.7}/>}
                    {key==="copy" ? <span>{label}</span>:null}
                  </button></HoverDetail>
                ))}
              </div>
            </div>
          ))}
          <AccountLink />
        </div>
      ) : null}
    </span>
  );
}

// What a click copies, per the "Copy as" setting.
export function copyText(item: CopyItem) {
  return copyPayload(item, setting("copy")).text;
}
