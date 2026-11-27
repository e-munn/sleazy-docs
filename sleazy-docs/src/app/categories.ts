// AI Elements ships no categories, so these were tagged once by hand (with AI help),
// grouping components by what they do. Used by the Category order.
const GROUPS: Record<string, string[]> = {
  Chat: ["message", "conversation", "prompt-input", "suggestion", "attachments", "model-selector", "open-in-chat", "checkpoint", "context", "shimmer", "question"],
  Reasoning: ["reasoning", "chain-of-thought", "inline-citation", "sources"],
  "Agents & tools": ["agent", "tool", "task", "plan", "queue", "confirmation", "environment-variables", "package-info"],
  Code: ["code-block", "snippet", "artifact", "jsx-preview", "web-preview", "sandbox", "terminal", "test-results", "stack-trace", "commit", "file-tree", "schema-display"],
  "Voice & media": ["audio-player", "speech-input", "transcription", "voice-selector", "mic-selector", "persona", "image"],
  Workflow: ["canvas", "connection", "controls", "edge", "node", "panel", "toolbar"],
};

export const categoryOf = Object.fromEntries(Object.entries(GROUPS).flatMap(([group, names]) => names.map(name => [name, group])));
