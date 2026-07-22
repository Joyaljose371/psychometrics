// src/App.jsx
import React, { useState } from "react";
import { ClipboardList, Calculator, FileText, Home as HomeIcon, ArrowLeft } from "lucide-react";
import Home from "./components/Home";
import ScoringScreen from "./components/ScoringScreen";
import StatsScreen from "./components/StatsScreen";
import ReportScreen from "./components/ReportScreen";
import { PAPER, CARD, INK, LINE, TEAL_DARK, btnGhost, mono } from "./styles/theme";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [scoringData, setScoringData] = useState({ fileName: null, columns: [], rows: [], scales: [], scoredRows: null, scoredColumns: null });
  const [reportEntries, setReportEntries] = useState([]);

  const addToReport = (entry) => setReportEntries((prev) => [...prev, { id: crypto.randomUUID(), ...entry }]);
  const removeEntry = (id) => setReportEntries((prev) => prev.filter((e) => e.id !== id));

  const nav = [
    { id: "scoring", label: "Scoring", icon: ClipboardList },
    { id: "stats", label: "Statistics", icon: Calculator },
    { id: "report", label: "Report", icon: FileText },
  ];

  return (
    <div style={{ background: PAPER, color: INK, minHeight: "100vh", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <div style={{ borderBottom: `1px solid ${LINE}`, background: CARD, padding: "12px 20px", display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={() => setScreen("home")} style={{ ...btnGhost, border: "none", fontWeight: 600, fontFamily: mono, color: INK }}><HomeIcon size={16} /> Research helper</button>
        <div style={{ width: 1, height: 20, background: LINE, margin: "0 4px" }} />
        {nav.map((n) => (
          <button key={n.id} onClick={() => setScreen(n.id)} style={{ ...btnGhost, border: "none", color: screen === n.id ? TEAL_DARK : "#4B5A55", fontWeight: screen === n.id ? 600 : 400 }}>
            <n.icon size={15} /> {n.label}{n.id === "report" && reportEntries.length > 0 ? ` (${reportEntries.length})` : ""}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 880, margin: "0 auto", padding: "24px 20px" }}>
        {screen !== "home" && (
          <button onClick={() => setScreen("home")} style={{ ...btnGhost, marginBottom: 16 }}><ArrowLeft size={14} /> Home</button>
        )}
        {screen === "home" && <Home go={setScreen} />}
        {screen === "scoring" && <ScoringScreen data={scoringData} setData={setScoringData} addToReport={addToReport} />}
        {screen === "stats" && <StatsScreen scoredAvailable={!!scoringData.scoredRows} sharedData={scoringData} addToReport={addToReport} />}
        {screen === "report" && <ReportScreen entries={reportEntries} removeEntry={removeEntry} />}
      </div>
    </div>
  );
}