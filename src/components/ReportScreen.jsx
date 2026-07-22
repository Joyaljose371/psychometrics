// src/components/ReportScreen.jsx
import React from "react";
import { Download, X } from "lucide-react";
import { card, btnGhost, TEAL, TEAL_DARK, mono } from "../styles/theme";

export default function ReportScreen({ entries, removeEntry }) {
  const download = () => {
    const text = entries.map((e) => `${e.title}\n${"-".repeat(e.title.length)}\n${e.content}`).join("\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "research-report.txt"; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ fontFamily: mono, fontSize: 15, fontWeight: 600, color: "#1E2A32" }}>Report entries</div>
        {entries.length > 0 && <button onClick={download} style={{ ...btnGhost, borderColor: TEAL, color: TEAL_DARK }}><Download size={14} /> Download report</button>}
      </div>
      {entries.length === 0 && <div style={{ ...card, color: "#4B5A55", fontSize: 13 }}>Nothing here yet — score some data or run a statistical test, then use "Add to report".</div>}
      {entries.map((e) => (
        <div key={e.id} style={card}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 14, marginBottom: 6, color: "#1E2A32" }}>{e.title}</div>
            <button onClick={() => removeEntry(e.id)} style={{ ...btnGhost, padding: 6 }}><X size={13} /></button>
          </div>
          <div style={{ fontSize: 13, color: "#333", whiteSpace: "pre-wrap" }}>{e.content}</div>
        </div>
      ))}
    </div>
  );
}