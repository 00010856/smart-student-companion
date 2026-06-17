import { useTheme } from "../contexts/ThemeContext";

export const lightColors = {
  bg: "#FAF8FB",
  card: "#FFFFFF",
  text: "#111827",
  muted: "#6B7280",
  softMuted: "#9CA3AF",
  border: "#D1D5DB",
  primary: "#071226",
  blue: "#2563EB",
  greenSoft: "#DDF3E8",
  green: "#22C55E",
  redSoft: "#FEE2E2",
  red: "#DC2626",
};

export const darkColors = {
  bg: "#0F172A",
  card: "#1E293B",
  text: "#F1F5F9",
  muted: "#94A3B8",
  softMuted: "#64748B",
  border: "#334155",
  primary: "#1C3252",
  blue: "#3B82F6",
  greenSoft: "#14532D",
  green: "#22C55E",
  redSoft: "#7F1D1D",
  red: "#EF4444",
};

// Static fallback for contexts where hooks cannot be used (e.g. login screen)
export const colors = lightColors;

export function useColors() {
  const { isDark } = useTheme();
  return isDark ? darkColors : lightColors;
}