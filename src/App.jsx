// src/App.jsx
import React, { useEffect, useRef, useState } from "react";
import {
  ClipboardList, Calculator, FileText, Home as HomeIcon, ArrowLeft,
  Info, Sparkles, Database, CheckCircle2, ChevronRight, BookOpen, ExternalLink, X
} from "lucide-react";
import Home from "./components/Home";
import ScoringScreen from "./components/ScoringScreen";
import StatsScreen from "./components/StatsScreen";
import ReportScreen from "./components/ReportScreen";
import GuideModal from "./components/GuideModal";
import { mono } from "./styles/theme";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [scoringData, setScoringData] = useState({
    fileName: null,
    columns: [],
    rows: [],
    scales: [],
    scoredRows: null,
    scoredColumns: null
  });
  const [reportEntries, setReportEntries] = useState([]);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [targetRect, setTargetRect] = useState(null);
  const [contextGuide, setContextGuide] = useState(null);
  const [toasts, setToasts] = useState([]);

  const brandRef = useRef(null);
  const scoringRef = useRef(null);
  const statsRef = useRef(null);
  const reportRef = useRef(null);
  const helpRef = useRef(null);

  // Toast notification dispatcher
  const notify = (message) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const tourSteps = [
    { key: "brand", title: "Home Dashboard", description: "Use Home anytime to get an overview of your research project or load sample surveys.", target: brandRef },
    { key: "scoring", title: "Psychometric Scoring", description: "Upload survey spreadsheets, configure subscales, reverse-score items, and compute composite scores.", target: scoringRef },
    { key: "stats", title: "Statistical Studio", description: "Run parametric & non-parametric tests (t-tests, ANOVA, correlations, regression) with instant APA 7th write-ups.", target: statsRef },
    { key: "report", title: "Report Builder", description: "Collect all scoring summaries and statistical findings in one clean document you can copy or export.", target: reportRef },
    { key: "help", title: "Interactive Help", description: "Click the Help icon anytime to re-launch this tour or explore tool guides.", target: helpRef },
  ];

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

  const addToReport = (entry) => {
    setReportEntries((prev) => [...prev, { id: crypto.randomUUID(), ...entry }]);
  };
  const removeEntry = (id) => {
    setReportEntries((prev) => prev.filter((e) => e.id !== id));
    notify("Entry removed from report.");
  };

  const nav = [
    { id: "scoring", label: "Scoring", icon: ClipboardList },
    { id: "stats", label: "Statistics", icon: Calculator },
    { id: "report", label: "Report", icon: FileText },
  ];

  useEffect(() => {
    if (screen === "scoring") {
      setContextGuide({
        title: "Scoring: Preparing Questionnaire Scales",
        description: "Upload an Excel or CSV file where each row is a participant and the first row contains item labels.",
        bullets: [
          "Supported formats: .xlsx, .xls, and .csv.",
          "Keep demographic columns (Age, Gender, ID) unassigned to preserve them in the export.",
          "Check 'Reverse-Scored' on negative valence items (e.g. formula (min+max)-val is applied automatically).",
          "Click 'Compute Scores' to generate composite scores and download a clean CSV."
        ]
      });
    } else if (screen === "stats") {
      setContextGuide({
        title: "Statistics: Hypothesis Testing Guide",
        description: "Test hypotheses on your scored questionnaire data or import any dataset.",
        bullets: [
          "Parametric tests (Independent t-test, Paired t-test, ANOVA, Pearson r) assume continuous normal distributions.",
          "Non-parametric alternatives (Mann-Whitney, Wilcoxon, Kruskal-Wallis, Spearman) handle ordinal or skewed items.",
          "Categorical variables can be tested with Chi-square (χ²).",
          "One-click 'Copy APA' or 'Add to Report' allows seamless integration into your research manuscript."
        ]
      });
    } else if (screen === "report") {
      setContextGuide({
        title: "Report Builder: Documenting Findings",
        description: "Compile and organize all generated APA write-ups and scoring summaries in one central place.",
        bullets: [
          "Add entries from the Scoring summary or any statistical test result.",
          "Export your report as Markdown (.md) or formatted plain text (.txt).",
          "Copy individual or all entries to your clipboard for easy pasting into Microsoft Word or Google Docs."
        ]
      });
    } else {
      setContextGuide(null);
    }
  }, [screen]);

  const currentTourStep = tourSteps[tourStep] || tourSteps[0];
  const hasActiveData = scoringData.rows.length > 0;
  const isDataScored = !!scoringData.scoredRows;

  return (
    <div className="app-container">
      {/* Top Sticky Navigation Header */}
      <header className="top-nav">
        <div className="nav-container">
          {/* Brand Logo */}
          <button
            ref={brandRef}
            onClick={() => setScreen("home")}
            className="brand-btn"
          >
            <div className="brand-icon">
              <Sparkles size={16} />
            </div>
            <span>Research Helper</span>
          </button>

          {/* Navigation Links */}
          <nav className="nav-links">
            {nav.map((n) => {
              const isActive = screen === n.id;
              const refMap = { scoring: scoringRef, stats: statsRef, report: reportRef };
              return (
                <button
                  key={n.id}
                  ref={refMap[n.id]}
                  onClick={() => setScreen(n.id)}
                  className={`nav-tab ${isActive ? "active" : ""}`}
                >
                  <n.icon size={15} />
                  <span>{n.label}</span>
                  {n.id === "report" && reportEntries.length > 0 && (
                    <span className="nav-badge">
                      {reportEntries.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Dataset Status & Tour Help */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {hasActiveData && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: isDataScored ? "#0F766E" : "#475569",
                  background: isDataScored ? "#F0FDFA" : "#F1F5F9",
                  border: `1px solid ${isDataScored ? "#CCFBF1" : "#E2E8F0"}`,
                  padding: "5px 12px",
                  borderRadius: 20
                }}
              >
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: isDataScored ? "#0D9488" : "#94A3B8" }} />
                <span>{scoringData.rows.length} rows {isDataScored ? "• Scored" : "• Raw"}</span>
              </div>
            )}

            <button
              ref={helpRef}
              onClick={() => {
                setShowGuideModal(true);
                setTourStep(0);
              }}
              className="btn-ghost"
              style={{ padding: "8px", width: 36, height: 36, borderRadius: 10 }}
              title="Launch Guided Tour"
            >
              <Info size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="main-content">
        {screen !== "home" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <button
              onClick={() => setScreen("home")}
              className="btn-ghost"
              style={{ fontSize: 13, padding: "7px 14px" }}
            >
              <ArrowLeft size={14} /> Back to Dashboard
            </button>

            {contextGuide && (
              <div style={{ fontSize: 13, fontWeight: 600, color: "#0F766E", display: "flex", alignItems: "center", gap: 6, background: "#F0FDFA", padding: "6px 14px", borderRadius: 8, border: "1px solid #CCFBF1" }}>
                <BookOpen size={14} color="#0D9488" /> {contextGuide.title}
              </div>
            )}
          </div>
        )}

        {screen === "home" && <Home go={setScreen} setScoringData={setScoringData} />}
        {screen === "scoring" && (
          <ScoringScreen
            data={scoringData}
            setData={setScoringData}
            addToReport={addToReport}
            notify={notify}
          />
        )}
        {screen === "stats" && (
          <StatsScreen
            scoredAvailable={!!scoringData.scoredRows}
            sharedData={scoringData}
            addToReport={addToReport}
            notify={notify}
          />
        )}
        {screen === "report" && (
          <ReportScreen
            entries={reportEntries}
            removeEntry={removeEntry}
            setEntries={setReportEntries}
            notify={notify}
          />
        )}

        {/* Contextual Drawer / Help Accordion */}
        {contextGuide && (screen === "scoring" || screen === "stats") && (
          <div className="card-box" style={{ marginTop: 24, padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <BookOpen size={16} color="#0D9488" />
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#0F172A" }}>{contextGuide.title}</h4>
              </div>
              <button
                onClick={() => setContextGuide(null)}
                style={{ color: "#94A3B8", fontSize: 12, fontWeight: 600 }}
              >
                Hide Guide
              </button>
            </div>
            <p style={{ margin: "0 0 10px", fontSize: 13, color: "#475569", lineHeight: 1.5 }}>
              {contextGuide.description}
            </p>
            <ul style={{ margin: 0, paddingLeft: 18, color: "#475569", fontSize: 12.5, lineHeight: 1.6 }}>
              {contextGuide.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        )}
      </main>

      {/* Floating Toast System */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <CheckCircle2 size={16} color="#2DD4BF" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* Global Footer */}
      <footer style={{ borderTop: "1px solid #E2E8F0", background: "#FFFFFF", padding: "18px 24px", marginTop: "auto" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, fontSize: 13, color: "#64748B" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span>© 2026 <strong>Research Helper</strong> — Psychometric Scoring & Statistical Suite</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span>Developed by Joyal Jose</span>
            <span style={{ width: 1, height: 12, background: "#E2E8F0" }} />
            <a
              href="https://www.linkedin.com/in/joyal-josepsy"
              target="_blank"
              rel="noreferrer"
              style={{ color: "#0F766E", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}
            >
              Connect on LinkedIn <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </footer>

      {/* Interactive Tour Guide Modal */}
      <GuideModal
        isOpen={showGuideModal}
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