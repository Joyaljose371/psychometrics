// src/styles/theme.js
// Modern, accessible design tokens for Research Helper

export const INK = "#0F172A";          // Deep Slate
export const INK_MUTED = "#475569";    // Slate 600
export const INK_LIGHT = "#64748B";    // Slate 500
export const PAPER = "#F8FAFC";        // Crisp Slate 50 background
export const PAPER_LIGHT = "#FFFFFF";  // Pure white card background
export const CARD = "#FFFFFF";
export const LINE = "#E2E8F0";         // Slate 200 border
export const LINE_MUTED = "#CBD5E1";   // Slate 300 border
export const LINE_FOCUS = "#0D9488";   // Focus ring

// Brand Accent Colors
export const TEAL = "#0D9488";         // Teal 600
export const TEAL_DARK = "#0F766E";    // Teal 700
export const TEAL_LIGHT = "#CCFBF1";   // Teal 100
export const TEAL_BG = "#F0FDFA";      // Teal 50

export const INDIGO = "#6366F1";       // Indigo 500
export const INDIGO_DARK = "#4F46E5";  // Indigo 600
export const INDIGO_BG = "#EEF2FF";    // Indigo 50

export const GOLD = "#D97706";         // Amber 600
export const GOLD_BG = "#FFFBEB";      // Amber 50
export const GOLD_BORDER = "#FDE68A";  // Amber 200

export const RUST = "#E11D48";         // Rose 600
export const RUST_BG = "#FFF1F2";      // Rose 50
export const RUST_BORDER = "#FECDD3";  // Rose 200

export const EMERALD = "#059669";      // Emerald 600
export const EMERALD_BG = "#ECFDF5";   // Emerald 50
export const EMERALD_BORDER = "#A7F3D0";// Emerald 200

// Typography
export const fontSans = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
export const mono = "'JetBrains Mono', ui-monospace, 'IBM Plex Mono', SFMono-Regular, Menlo, Monaco, Consolas, monospace";

// UI Shadows
export const shadowSm = "0 1px 2px 0 rgba(0, 0, 0, 0.05)";
export const shadowMd = "0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04)";
export const shadowLg = "0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.03)";
export const shadowXl = "0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.04)";
export const shadowGlow = "0 0 20px rgba(13, 148, 136, 0.15)";

// UI Component Base Styles
export const inputStyle = {
  border: `1px solid ${LINE}`,
  borderRadius: 8,
  padding: "8px 12px",
  fontSize: 14,
  fontFamily: fontSans,
  background: "#FFFFFF",
  color: INK,
  outline: "none",
  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: shadowSm,
};

export const btnGhost = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  background: "#FFFFFF",
  border: `1px solid ${LINE}`,
  borderRadius: 10,
  padding: "8px 14px",
  fontSize: 13,
  fontWeight: 500,
  fontFamily: fontSans,
  color: INK,
  cursor: "pointer",
  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: shadowSm,
};

export const btnPrimary = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  background: "linear-gradient(135deg, #0F766E 0%, #0D9488 100%)",
  color: "#FFFFFF",
  padding: "10px 18px",
  borderRadius: 10,
  fontSize: 14,
  fontWeight: 600,
  fontFamily: fontSans,
  border: "none",
  cursor: "pointer",
  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: "0 2px 4px rgba(13, 148, 136, 0.25)",
};

export const btnSecondary = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  background: "#0F172A",
  color: "#FFFFFF",
  padding: "10px 18px",
  borderRadius: 10,
  fontSize: 14,
  fontWeight: 600,
  fontFamily: fontSans,
  border: "none",
  cursor: "pointer",
  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: "0 2px 4px rgba(15, 23, 42, 0.2)",
};

export const card = {
  background: CARD,
  border: `1px solid ${LINE}`,
  borderRadius: 16,
  padding: 24,
  marginBottom: 16,
  boxShadow: shadowSm,
  transition: "box-shadow 0.2s ease, border-color 0.2s ease",
};

export const thStyle = {
  textAlign: "left",
  padding: "10px 14px",
  fontFamily: mono,
  fontWeight: 600,
  fontSize: 12,
  letterSpacing: "0.03em",
  color: INK_MUTED,
  borderBottom: `1px solid ${LINE}`,
  background: "#F8FAFC",
};

export const tdStyle = {
  padding: "10px 14px",
  color: INK,
  fontSize: 13,
  borderBottom: `1px solid ${LINE}`,
};