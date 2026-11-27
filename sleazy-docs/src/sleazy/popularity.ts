// Curated seed counts, not measured traffic. Favor broadly reusable building blocks
// over specialized integrations. Keep this modest until real copy events replace it.
// Counts drive both the card label and Popular/Auto fallback ordering.
const SEED_COPIES: Record<string, number> = {
  // AI chat foundations, then tools/reasoning, then specialized developer/media UI.
  "prompt-input": 386, message: 342, conversation: 297,
  "code-block": 264, reasoning: 231, tool: 208,
  suggestion: 183, attachments: 167, "model-selector": 149,
  sources: 132, shimmer: 121, "chain-of-thought": 113,
  artifact: 104, agent: 97, "inline-citation": 89,
  confirmation: 83, task: 78, plan: 73, image: 68,
  "file-tree": 64, terminal: 59, context: 55, question: 51,
  "speech-input": 47, "web-preview": 44, snippet: 41,
  "audio-player": 38, "open-in-chat": 35, queue: 32,
  canvas: 29, node: 27, checkpoint: 25, transcription: 23,
  sandbox: 21, "jsx-preview": 19, "voice-selector": 18,
  "schema-display": 17, persona: 16, "test-results": 15,
  "mic-selector": 14, "stack-trace": 13, commit: 12,
  "environment-variables": 11, "package-info": 10,
  controls: 9, toolbar: 8, panel: 7, edge: 6, connection: 5,

  // Everyday UI: actions/forms/layout recur more than niche presentation controls.
  button: 487, input: 412, card: 358, badge: 279,
  select: 246, tabs: 218, textarea: 196, checkbox: 178,
  skeleton: 163, switch: 147, accordion: 134, avatar: 123,
  table: 112, alert: 103, "dropdown-menu": 98, dialog: 94,
  tooltip: 88, label: 82, separator: 76, progress: 71,
  "radio-group": 65, breadcrumb: 60, pagination: 54,
  slider: 49, spinner: 45, "input-group": 40, field: 36,
  empty: 31, collapsible: 27, toggle: 23, "toggle-group": 20,
  "button-group": 17, "native-select": 14, kbd: 11, item: 8,

  // Text loaders: familiar feedback first, more decorative effects later.
  dot: 96, typewriter: 81, scramble: 67, breathe: 53,
  underline: 42, morph: 34, fill: 28, ripple: 22,
  block: 18, goo: 13, drop: 9,
};

export function copyCount(name: string): number {
  if (Object.hasOwn(SEED_COPIES, name)) return SEED_COPIES[name];

  // Background patterns: quiet dots and lines are easier to reuse than bold motifs.
  const pattern = /^(tile|svg|soft|funky)-(.+)$/.exec(name);
  if (pattern) {
    const counts: Record<string, number> = {
      dots: 62, lines: 51, cross: 38, waves: 29, plus: 24,
      checker: 20, zigzag: 17, wavy: 15, rings: 13,
      staggered: 11, brick: 9, retro: 7, steel: 5,
    };
    const adjustment: Record<string, number> = { tile: 0, soft: -2, svg: -4, funky: 0 };
    return Math.max(1, (counts[pattern[2]] ?? 5) + adjustment[pattern[1]]);
  }

  // Uncurated registry entries start small and tied, preserving their source order.
  return 3;
}
