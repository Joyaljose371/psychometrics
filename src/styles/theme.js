// src/styles/theme.js
export const INK = "#1E2A32";
export const PAPER = "#EEF1EF";
export const CARD = "#FFFFFF";
export const LINE = "#CBD1CC";
export const TEAL = "#2F6F6B";
export const TEAL_DARK = "#1E4B48";
export const GOLD = "#9C7A1F";
export const RUST = "#9C4B3A";
export const mono = "ui-monospace, 'IBM Plex Mono', monospace";

export const inputStyle = { border: `1px solid ${LINE}`, borderRadius: 6, padding: "6px 8px", fontSize: 13, background: "#fff", color: INK };
export const btnGhost = { display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: `1px solid ${LINE}`, borderRadius: 8, padding: "7px 12px", fontSize: 13, color: INK, cursor: "pointer" };
export const btnPrimary = { display: "inline-flex", alignItems: "center", gap: 6, background: INK, color: "#fff", padding: "10px 18px", borderRadius: 8, fontSize: 14, fontWeight: 500, border: "none", cursor: "pointer" };
export const card = { background: CARD, border: `1px solid ${LINE}`, borderRadius: 12, padding: 18, marginBottom: 14 };
export const thStyle = { textAlign: "left", padding: "8px 12px", fontFamily: mono, fontWeight: 600, fontSize: 12, color: "#4B5A55" };
export const tdStyle = { padding: "7px 12px", color: INK };