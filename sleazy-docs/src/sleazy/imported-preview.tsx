"use client";
import {usePreviewMotion} from "./gallery-preview";
import dynamic from "next/dynamic";
import { Component, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
const demos: Record<string, React.ComponentType> = {
  "magicui/marquee": dynamic(() => import("@/components/imported/magicui/marquee/demo"), { ssr: false }),
  "magicui/border-beam": dynamic(() => import("@/components/imported/magicui/border-beam/demo"), { ssr: false }),
  "magicui/shine-border": dynamic(() => import("@/components/imported/magicui/shine-border/demo"), { ssr: false }),
  "magicui/number-ticker": dynamic(() => import("@/components/imported/magicui/number-ticker/demo"), { ssr: false }),
  "magicui/word-rotate": dynamic(() => import("@/components/imported/magicui/word-rotate/demo"), { ssr: false }),
  "magicui/blur-fade": dynamic(() => import("@/components/imported/magicui/blur-fade/demo"), { ssr: false }),
  "magicui/dot-pattern": dynamic(() => import("@/components/imported/magicui/dot-pattern/demo"), { ssr: false }),
  "magicui/shimmer-button": dynamic(() => import("@/components/imported/magicui/shimmer-button/demo"), { ssr: false }),
  "aceternity/background-beams": dynamic(() => import("@/components/imported/aceternity/background-beams/demo"), { ssr: false }),
  "aceternity/background-gradient": dynamic(() => import("@/components/imported/aceternity/background-gradient/demo"), { ssr: false }),
  "aceternity/text-generate-effect": dynamic(() => import("@/components/imported/aceternity/text-generate-effect/demo"), { ssr: false }),
  "aceternity/typewriter-effect": dynamic(() => import("@/components/imported/aceternity/typewriter-effect/demo"), { ssr: false }),
  "aceternity/wobble-card": dynamic(() => import("@/components/imported/aceternity/wobble-card/demo"), { ssr: false }),
  "aceternity/hover-border-gradient": dynamic(() => import("@/components/imported/aceternity/hover-border-gradient/demo"), { ssr: false }),
  "aceternity/moving-border": dynamic(() => import("@/components/imported/aceternity/moving-border/demo"), { ssr: false }),
  "aceternity/bento-grid": dynamic(() => import("@/components/imported/aceternity/bento-grid/demo"), { ssr: false }),
  "reactbits/BlurText-TS-TW": dynamic(() => import("@/components/imported/reactbits/BlurText-TS-TW/demo"), { ssr: false }),
  "reactbits/ShinyText-TS-TW": dynamic(() => import("@/components/imported/reactbits/ShinyText-TS-TW/demo"), { ssr: false }),
  "reactbits/GradientText-TS-TW": dynamic(() => import("@/components/imported/reactbits/GradientText-TS-TW/demo"), { ssr: false }),
  "reactbits/CountUp-TS-TW": dynamic(() => import("@/components/imported/reactbits/CountUp-TS-TW/demo"), { ssr: false }),
  "reactbits/FadeContent-TS-TW": dynamic(() => import("@/components/imported/reactbits/FadeContent-TS-TW/demo"), { ssr: false }),
  "reactbits/ClickSpark-TS-TW": dynamic(() => import("@/components/imported/reactbits/ClickSpark-TS-TW/demo"), { ssr: false }),
  "reactbits/StarBorder-TS-TW": dynamic(() => import("@/components/imported/reactbits/StarBorder-TS-TW/demo"), { ssr: false }),
  "reactbits/TiltedCard-TS-TW": dynamic(() => import("@/components/imported/reactbits/TiltedCard-TS-TW/demo"), { ssr: false }),
};
class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p>Preview unavailable. You can still copy this component.</p> : this.props.children; }
}
export function ImportedPreview({ id }: { id: string }) {
  const animated=usePreviewMotion();
  const Demo = demos[id];
  const [replay, setReplay] = useState(0);
  if (!Demo) return <p>Preview unavailable.</p>;
  return <div className="sleazy-imported-preview" onPointerEnter={() => {if(animated)setReplay(n => n + 1);}}>
    <PreviewBoundary><MotionConfig reducedMotion={animated?"never":"always"}><Demo key={replay} /></MotionConfig></PreviewBoundary>
  </div>;
}
