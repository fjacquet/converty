export type Tone = "good" | "warning" | "serious" | "critical";

export const TONE_VAR: Record<Tone, string> = {
  good: "var(--color-status-good)",
  warning: "var(--color-status-warning)",
  serious: "var(--color-status-serious)",
  critical: "var(--color-status-critical)",
};
