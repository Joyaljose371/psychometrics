// src/components/ReportScreen.jsx
import React, { useState } from "react";
import { Download, X, Copy, Check, Trash2, FileText, Sparkles, BookOpen, Layers } from "lucide-react";
import { TEAL, TEAL_DARK, TEAL_BG, RUST, RUST_BG, LINE, mono, shadowSm, shadowMd } from "../styles/theme";

export default function ReportScreen({ entries, removeEntry, setEntries, notify }) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const downloadTxt = () => {
    if (entries.length === 0) return;
    const text = entries
      .map((e, idx) => `[Entry ${idx + 1}] ${e.title}\n${"=".repeat(e.title.length + 10)}\n${e.content}`)
      .join("\n\n------------------------------------------------------------\n\n");
    const header = `RESEARCH FINDINGS & PSYCHOMETRIC REPORT\nGenerated on: ${new Date().toLocaleString()}\nTotal entries: ${entries.length}\n============================================================\n\n`;
    const blob = new Blob([header + text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `research-report-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    if (notify) notify("Report downloaded as plain text.");
  };

  const downloadMarkdown = () => {
    if (entries.length === 0) return;
    const text = entries
      .map((e, idx) => `### ${idx + 1}. ${e.title}\n\n\`\`\`\n${e.content}\n\`\`\``)
      .join("\n\n---\n\n");
    const header = `# Research Findings & Psychometric Report\n*Generated on: ${new Date().toLocaleString()}*\n\n---\n\n`;
    const blob = new Blob([header + text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `research-report-${new Date().toISOString().split("T")[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
    if (notify) notify("Report downloaded as Markdown.");
  };

  const copyAll = () => {
    if (entries.length === 0) return;
    const text = entries
      .map((e, idx) => `${idx + 1}. ${e.title}\n${e.content}`)
      .join("\n\n------------------------\n\n");
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
    if (notify) notify("All report entries copied to clipboard!");
  };

  const copySingle = (e) => {
    navigator.clipboard.writeText(`${e.title}\n${e.content}`);
    setCopiedId(e.id);
    setTimeout(() => setCopiedId(null), 2000);
    if (notify) notify(`Copied "${e.title}" to clipboard!`);
  };

  return (
    <div className="animate-fade-in">
      {/* Top Header & Export Actions */}
      <div className="card-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <BookOpen size={20} color={TEAL_DARK} />
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "#0F172A" }}>
              Research Report Builder {entries.length > 0 && `(${entries.length})`}
            </h2>
          </div>
          <p style={{ fontSize: 13, color: "#64748B", margin: "4px 0 0" }}>
            Aggregated statistical analyses, APA write-ups, and scale scoring summaries.
          </p>
        </div>

        {entries.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={copyAll} className="btn-ghost">
              {copiedAll ? <Check size={14} color={TEAL} /> : <Copy size={14} />}
              {copiedAll ? "Copied All" : "Copy All"}
            </button>
            <button onClick={downloadTxt} className="btn-ghost" style={{ borderColor: TEAL, color: TEAL_DARK }}>
              <Download size={14} /> Download .TXT
            </button>
            <button onClick={downloadMarkdown} className="btn-ghost" style={{ borderColor: "#6366F1", color: "#4F46E5" }}>
              <Download size={14} /> Download .MD
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {entries.length === 0 && (
        <div className="card-box" style={{ textAlign: "center", padding: "48px 24px" }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: TEAL_BG, color: TEAL_DARK, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <FileText size={26} />
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0F172A", margin: "0 0 8px" }}>Your Report is Empty</h3>
          <p style={{ fontSize: 13.5, color: "#64748B", maxWidth: 440, margin: "0 auto 16px", lineHeight: 1.6 }}>
            As you score questionnaire scales in <strong>Scoring</strong> or run hypothesis tests in <strong>Statistics</strong>, click <em>"Add to report"</em> to gather your findings here.
          </p>
        </div>
      )}

      {/* Report Entries List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {entries.map((e, idx) => (
          <div key={e.id} className="card-box" style={{ padding: 20, marginBottom: 0, position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: TEAL, background: TEAL_BG, padding: "2px 8px", borderRadius: 6 }}>
                  #{idx + 1}
                </span>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: "#0F172A" }}>{e.title}</h3>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  onClick={() => copySingle(e)}
                  className="btn-ghost"
                  style={{ padding: "4px 10px", fontSize: 12 }}
                  title="Copy this entry to clipboard"
                >
                  {copiedId === e.id ? <Check size={12} color={TEAL} /> : <Copy size={12} />}
                  {copiedId === e.id ? "Copied" : "Copy"}
                </button>
                <button
                  onClick={() => removeEntry(e.id)}
                  className="btn-ghost"
                  style={{ padding: "4px 8px", color: RUST, borderColor: "#FECDD3", background: RUST_BG }}
                  title="Remove from report"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            <div style={{ background: "#F8FAFC", borderRadius: 10, padding: 14, border: "1px solid #E2E8F0", fontSize: 13.5, color: "#1E293B", whiteSpace: "pre-wrap", lineHeight: 1.6, fontFamily: e.content.includes("M =") || e.content.includes("t(") ? mono : "inherit" }}>
              {e.content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}