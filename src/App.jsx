// src/App.jsx
import React, { useEffect, useRef, useState } from "react";
import { ClipboardList, Calculator, FileText, Home as HomeIcon, ArrowLeft, Info } from "lucide-react";
import Home from "./components/Home";
import ScoringScreen from "./components/ScoringScreen";
import StatsScreen from "./components/StatsScreen";
import ReportScreen from "./components/ReportScreen";
import GuideModal from "./components/GuideModal";
import { PAPER, CARD, INK, LINE, TEAL_DARK, btnGhost, mono } from "./styles/theme";

// Main application shell that controls screen navigation, shared data state,
// and the guided help experience throughout the website.
export default function App() {
  // Tracks which section of the app is currently active.
  const [screen, setScreen] = useState("home");

  // Shared scoring and report state that is passed into the different screens.
  const [scoringData, setScoringData] = useState({ fileName: null, columns: [], rows: [], scales: [], scoredRows: null, scoredColumns: null });
  const [reportEntries, setReportEntries] = useState([]);
  // Controls the onboarding/tutorial overlay shown at the beginning.
  const [showGuideModal, setShowGuideModal] = useState(true);
  const [tourStep, setTourStep] = useState(0);
  const [targetRect, setTargetRect] = useState(null);

  // Context-specific help shown on Scoring and Statistics pages.
  const [contextGuide, setContextGuide] = useState(null);

  // References to the main navigation buttons so the tutorial can point to them.
  const brandRef = useRef(null);
  const scoringRef = useRef(null);
  const statsRef = useRef(null);
  const reportRef = useRef(null);
  const helpRef = useRef(null);
  const contentRef = useRef(null);

  // Start the introduction tour automatically when the app first loads.
  useEffect(() => {
    setShowGuideModal(true);
    setTourStep(0);
  }, []);

  // Each tour step includes the UI target and the description shown in the helper box.
  const tourSteps = [
    { key: "brand", title: "Start here", description: "Use the Home button to return to the main screen at any time.", target: brandRef },
    { key: "scoring", title: "Open Scoring", description: "Click Scoring to upload your data and prepare questionnaire scores.", target: scoringRef },
    { key: "stats", title: "View statistics", description: "Use Statistics to run correlations, tests, and other analyses on your data.", target: statsRef },
    { key: "report", title: "Save findings", description: "Open Report to keep summaries and useful notes in one place.", target: reportRef },
    { key: "help", title: "Need help again?", description: "Use Help anytime to see this quick tour again.", target: helpRef },
    { key: "content", title: "Explore the workspace", description: "The main area will change based on the tool you choose, so follow the highlighted controls here.", target: contentRef },
  ];

  // Keep the highlighted target rectangle in sync as the user moves through the tour.
  useEffect(() => {
    if (!showGuideModal) return;

    const currentTarget = tourSteps[tourStep]?.target?.current;
    if (!currentTarget) return;

    const updateRect = () => setTargetRect(currentTarget.getBoundingClientRect());
    updateRect();
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);

    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [showGuideModal, tourStep, screen]);

  // Add or remove entries from the report summary list.
  const addToReport = (entry) => setReportEntries((prev) => [...prev, { id: crypto.randomUUID(), ...entry }]);
  const removeEntry = (id) => setReportEntries((prev) => prev.filter((e) => e.id !== id));

  // Main navigation items shown at the top of the app.
  const nav = [
    { id: "scoring", label: "Scoring", icon: ClipboardList },
    { id: "stats", label: "Statistics", icon: Calculator },
    { id: "report", label: "Report", icon: FileText },
  ];

  // Show short, action-focused instructions when the user enters the scoring or statistics pages.
  useEffect(() => {
    if (screen === "scoring") {
      setContextGuide({
        title: "Scoring: prepare your data",
        description: "Upload a spreadsheet with one row per participant and a header row at the top.",
        bullets: [
          "Use .xlsx, .xls, or .csv files.",
          "Keep one participant per row and one header row at the top.",
          "Leave missing values blank instead of writing N/A or -.",
          "Assign response columns to scales after the file is uploaded."
        ]
      });
    } else if (screen === "stats") {
      setContextGuide({
        title: "Statistics: choose the right test",
        description: "Use your scored data or upload a separate file with clear numeric and grouping columns.",
        bullets: [
          "Upload a data file with column names in the first row.",
          "Use numeric columns for outcomes and categorical columns for groups.",
          "For t-tests and ANOVA, pick a grouping column with 2 or 3+ categories accordingly.",
          "For paired tests, select two related numeric columns."
        ]
      });
    } else if (screen === "report") {
      setContextGuide({
        title: "Report: save your findings",
        description: "Keep useful results and notes in one place while you explore the app.",
        bullets: [
          "Add summaries from Scoring or Statistics to the report.",
          "Use short titles so your findings are easy to scan.",
          "Remove entries later if you want to clean up the report."
        ]
      });
    } else {
      setContextGuide(null);
    }
  }, [screen]);

  // Select the current tour message based on the active step.
  const currentTourStep = tourSteps[tourStep] || tourSteps[0];
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 640;

  return (
    <div style={{ background: PAPER, color: INK, minHeight: "100vh", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <div style={{ borderBottom: `1px solid ${LINE}`, background: CARD, padding: "12px 20px", display: "flex", alignItems: "center", gap: 6, flexWrap: "nowrap", overflowX: "auto" }}>
        <button ref={brandRef} onClick={() => setScreen("home")} style={{ ...btnGhost, border: "none", fontWeight: 600, fontFamily: mono, color: INK, whiteSpace: "nowrap", flexShrink: 0 }}><HomeIcon size={16} /> Research helper</button>
        <div style={{ width: 1, height: 20, background: LINE, margin: "0 4px", flexShrink: 0 }} />
        {nav.map((n) => (
          <button
            key={n.id}
            ref={n.id === "scoring" ? scoringRef : n.id === "stats" ? statsRef : n.id === "report" ? reportRef : null}
            onClick={() => setScreen(n.id)}
            style={{ ...btnGhost, border: "none", color: screen === n.id ? TEAL_DARK : "#4B5A55", fontWeight: screen === n.id ? 600 : 400, whiteSpace: "nowrap", flexShrink: 0 }}
          >
            <n.icon size={15} /> {n.label}{n.id === "report" && reportEntries.length > 0 ? ` (${reportEntries.length})` : ""}
          </button>
        ))}
        <button ref={helpRef} onClick={() => setShowGuideModal(true)} style={{ ...btnGhost, border: "none", color: INK, marginLeft: "auto", padding: "8px 10px", display: "inline-flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, flexShrink: 0 }}>
          <Info size={15} />
        </button>
      </div>

      <div ref={contentRef} style={{ maxWidth: 880, margin: "0 auto", padding: "24px 20px" }}>
        {screen !== "home" && (
          <button onClick={() => setScreen("home")} style={{ ...btnGhost, marginBottom: 16 }}><ArrowLeft size={14} /> Home</button>
        )}
        {screen === "home" && <Home go={setScreen} />}
        {screen === "scoring" && <ScoringScreen data={scoringData} setData={setScoringData} addToReport={addToReport} />}
        {screen === "stats" && <StatsScreen scoredAvailable={!!scoringData.scoredRows} sharedData={scoringData} addToReport={addToReport} />}
        {screen === "report" && <ReportScreen entries={reportEntries} removeEntry={removeEntry} />}
      </div>

      {/* Shared footer shown on every page of the application. */}
      <footer style={{ borderTop: `1px solid ${LINE}`, background: CARD, padding: "16px 20px", textAlign: "center" }}>
        <div style={{ maxWidth: 880, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "8px 12px", fontSize: 13, color: "#4B5A55" }}>
          <span>© 2026 Developed by Joyal Jose</span>
          <span style={{ display: "inline-block", width: 1, height: 12, background: LINE }} />
          <a href="https://www.linkedin.com/in/joyal-josepsy" target="_blank" rel="noreferrer" style={{ color: TEAL_DARK, fontWeight: 600, textDecoration: "none" }}>
            Connect on LinkedIn
          </a>
        </div>
      </footer>

      {/* Inline help panel shown beneath the Scoring and Statistics content. */}
      {contextGuide && (screen === "scoring" || screen === "stats") && (
        <div style={{ maxWidth: 880, margin: "16px auto 0", padding: "0 20px 24px" }}>
          <div style={{ background: "#ffffff", border: "1px solid #d9e7e4", borderRadius: 16, padding: 16, boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{contextGuide.title}</h3>
              <button onClick={() => setContextGuide(null)} style={{ color: "#64748b", fontSize: 13, fontWeight: 600 }}>Hide</button>
            </div>
            <p style={{ margin: "0 0 8px", fontSize: 14, lineHeight: 1.6, color: "#334155" }}>{contextGuide.description}</p>
            <ul style={{ margin: 0, paddingLeft: 18, color: "#334155", fontSize: 13, lineHeight: 1.7 }}>
              {contextGuide.bullets.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      )}

      <GuideModal
        isOpen={showGuideModal && !contextGuide}
        onClose={() => {
          setShowGuideModal(false);
          setTourStep(0);
        }}
        variant="tour"
        targetRect={targetRect}
        title={currentTourStep.title}
        description={currentTourStep.description}
        stepIndex={tourStep + 1}
        totalSteps={tourSteps.length}
        onNext={() => {
          if (tourStep < tourSteps.length - 1) {
            setTourStep((prev) => prev + 1);
          } else {
            setShowGuideModal(false);
            setTourStep(0);
          }
        }}
        onPrevious={() => setTourStep((prev) => (prev > 0 ? prev - 1 : prev))}
        onSkip={() => {
          setShowGuideModal(false);
          setTourStep(0);
        }}
      />
    </div>
  );
}