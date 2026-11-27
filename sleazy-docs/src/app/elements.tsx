"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";

// Each AI Elements component's preview: its official example, loaded in the browser only
// (some draw with WebGL or read the window). Components without their own example share
// the nearest one; the workflow parts all use the workflow demo.
const examples: Record<string, React.ComponentType> = {
  "agent": dynamic(() => import("@/components/ai-elements/examples/agent"), { ssr: false }),
  "artifact": dynamic(() => import("@/components/ai-elements/examples/artifact"), { ssr: false }),
  "attachments": dynamic(() => import("@/components/ai-elements/examples/attachments"), { ssr: false }),
  "audio-player": dynamic(() => import("@/components/ai-elements/examples/audio-player"), { ssr: false }),
  "canvas": dynamic(() => import("@/components/ai-elements/examples/workflow"), { ssr: false }),
  "chain-of-thought": dynamic(() => import("@/components/ai-elements/examples/chain-of-thought"), { ssr: false }),
  "checkpoint": dynamic(() => import("@/components/ai-elements/examples/checkpoint"), { ssr: false }),
  "code-block": dynamic(() => import("@/components/ai-elements/examples/code-block"), { ssr: false }),
  "commit": dynamic(() => import("@/components/ai-elements/examples/commit"), { ssr: false }),
  "confirmation": dynamic(() => import("@/components/ai-elements/examples/confirmation"), { ssr: false }),
  "connection": dynamic(() => import("@/components/ai-elements/examples/workflow"), { ssr: false }),
  "context": dynamic(() => import("@/components/ai-elements/examples/context"), { ssr: false }),
  "controls": dynamic(() => import("@/components/ai-elements/examples/workflow"), { ssr: false }),
  "conversation": dynamic(() => import("@/components/ai-elements/examples/conversation"), { ssr: false }),
  "edge": dynamic(() => import("@/components/ai-elements/examples/workflow"), { ssr: false }),
  "environment-variables": dynamic(() => import("@/components/ai-elements/examples/environment-variables"), { ssr: false }),
  "file-tree": dynamic(() => import("@/components/ai-elements/examples/file-tree"), { ssr: false }),
  "image": dynamic(() => import("@/components/ai-elements/examples/image"), { ssr: false }),
  "inline-citation": dynamic(() => import("@/components/ai-elements/examples/inline-citation"), { ssr: false }),
  "jsx-preview": dynamic(() => import("@/components/ai-elements/examples/jsx-preview"), { ssr: false }),
  "message": dynamic(() => import("@/components/ai-elements/examples/message"), { ssr: false }),
  "mic-selector": dynamic(() => import("@/components/ai-elements/examples/mic-selector"), { ssr: false }),
  "model-selector": dynamic(() => import("@/components/ai-elements/examples/model-selector"), { ssr: false }),
  "node": dynamic(() => import("@/components/ai-elements/examples/workflow"), { ssr: false }),
  "open-in-chat": dynamic(() => import("@/components/ai-elements/examples/open-in-chat"), { ssr: false }),
  "package-info": dynamic(() => import("@/components/ai-elements/examples/package-info"), { ssr: false }),
  "panel": dynamic(() => import("@/components/ai-elements/examples/workflow"), { ssr: false }),
  "persona": dynamic(() => import("@/components/ai-elements/examples/persona-command"), { ssr: false }),
  "plan": dynamic(() => import("@/components/ai-elements/examples/plan"), { ssr: false }),
  "prompt-input": dynamic(() => import("@/components/ai-elements/examples/prompt-input"), { ssr: false }),
  "question": dynamic(() => import("@/components/ai-elements/examples/question"), { ssr: false }),
  "queue": dynamic(() => import("@/components/ai-elements/examples/queue"), { ssr: false }),
  "reasoning": dynamic(() => import("@/components/ai-elements/examples/reasoning"), { ssr: false }),
  "sandbox": dynamic(() => import("@/components/ai-elements/examples/sandbox"), { ssr: false }),
  "schema-display": dynamic(() => import("@/components/ai-elements/examples/schema-display"), { ssr: false }),
  "shimmer": dynamic(() => import("@/components/ai-elements/examples/shimmer"), { ssr: false }),
  "snippet": dynamic(() => import("@/components/ai-elements/examples/snippet"), { ssr: false }),
  "sources": dynamic(() => import("@/components/ai-elements/examples/sources"), { ssr: false }),
  "speech-input": dynamic(() => import("@/components/ai-elements/examples/speech-input"), { ssr: false }),
  "stack-trace": dynamic(() => import("@/components/ai-elements/examples/stack-trace"), { ssr: false }),
  "suggestion": dynamic(() => import("@/components/ai-elements/examples/suggestion"), { ssr: false }),
  "task": dynamic(() => import("@/components/ai-elements/examples/task"), { ssr: false }),
  "terminal": dynamic(() => import("@/components/ai-elements/examples/terminal"), { ssr: false }),
  "test-results": dynamic(() => import("@/components/ai-elements/examples/test-results"), { ssr: false }),
  "tool": dynamic(() => import("@/components/ai-elements/examples/tool"), { ssr: false }),
  "toolbar": dynamic(() => import("@/components/ai-elements/examples/workflow"), { ssr: false }),
  "transcription": dynamic(() => import("@/components/ai-elements/examples/transcription"), { ssr: false }),
  "voice-selector": dynamic(() => import("@/components/ai-elements/examples/voice-selector"), { ssr: false }),
  "web-preview": dynamic(() => import("@/components/ai-elements/examples/web-preview"), { ssr: false }),
};


// One broken demo leaves its own card empty instead of taking down the page.
class Contain extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p className="sleazy-text-card">Preview unavailable. Component source is still available to copy.</p> : this.props.children;
  }
}

// The lookup happens here, in the browser: the server can't reach into a client module's object.
// AI Elements' tooltips need a provider above them.
export function ElementPreview({ name }: { name: string }) {
  const Example = examples[name];
  if (!Example) return null;
  return (
    <Contain>
      <TooltipProvider>
        <Example />
      </TooltipProvider>
    </Contain>
  );
}
