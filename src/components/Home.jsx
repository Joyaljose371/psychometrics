// src/components/Home.jsx
import React from "react";
import { ClipboardList, Calculator, FileText } from "lucide-react";
import { card, TEAL_DARK, mono } from "../styles/theme";

export default function Home({ go }) {
  const items = [
    { id: "scoring", icon: ClipboardList, title: "Scoring", desc: "Turn raw responses (numbers or words) into subscale scores, with reverse-scoring and demographic columns kept intact." },
    { id: "stats", icon: Calculator, title: "Statistical tools", desc: "Run a t-test, ANOVA, correlation, or chi-square on any dataset — scored or not." },
    { id: "report", icon: FileText, title: "Report builder", desc: "Collect results from Scoring and Statistics into one write-up you can copy or export." },
  ];
  return (
    <div>
      <div style={{ marginBottom: 26 }}>
        <div style={{ fontFamily: mono, fontSize: 12, letterSpacing: 1.5, color: TEAL_DARK, textTransform: "uppercase" }}>Research helper</div>
        <h1 style={{ fontFamily: mono, fontSize: 26, fontWeight: 600, margin: "6px 0 4px", color: "#1E2A32" }}>What are we working on?</h1>
        <p style={{ fontSize: 14, color: "#4B5A55", maxWidth: 560 }}>Pick a tool. Data you score here can be sent straight into the statistics or report tools.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
        {items.map((it) => (
          <button key={it.id} onClick={() => go(it.id)} style={{ ...card, textAlign: "left", cursor: "pointer", marginBottom: 0 }}>
            <it.icon size={20} color={TEAL_DARK} />
            <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 15, margin: "10px 0 6px", color: "#1E2A32" }}>{it.title}</div>
            <div style={{ fontSize: 13, color: "#4B5A55" }}>{it.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}