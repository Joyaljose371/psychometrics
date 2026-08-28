// src/components/Home.jsx
import React from "react";
import { ClipboardList, Calculator, FileText, ArrowRight, Sparkles, Database, CheckCircle2, Layers } from "lucide-react";
import { TEAL, TEAL_DARK, mono } from "../styles/theme";
import { getSampleDataset } from "../utils/sampleData";

export default function Home({ go, setScoringData }) {
  const tools = [
    {
      id: "scoring",
      icon: ClipboardList,
      title: "Psychometric Scoring",
      badge: "Step 1: Prep & Score",
      badgeColor: "#0D9488",
      badgeBg: "#F0FDFA",
      desc: "Transform raw Likert scales, numeric responses, or qualitative strings into composite scale scores.",
      features: ["Auto reverse-scoring items", "Sum or Mean score methods", "Preserves demographic columns", "One-click CSV export"]
    },
    {
      id: "stats",
      icon: Calculator,
      title: "Statistical Studio",
      badge: "Step 2: Hypotheses & Tests",
      badgeColor: "#6366F1",
      badgeBg: "#EEF2FF",
      desc: "Run parametric and non-parametric tests on scored scales or custom datasets with instant APA formatting.",
      features: ["Independent & Paired t-tests", "One-way ANOVA & Kruskal-Wallis", "Pearson & Spearman Correlations", "Chi-Square & Linear Regression"]
    },
    {
      id: "report",
      icon: FileText,
      title: "Report Builder",
      badge: "Step 3: Document Findings",
      badgeColor: "#D97706",
      badgeBg: "#FFFBEB",
      desc: "Compile APA write-ups, statistical metrics, and scoring notes into an exportable research report.",
      features: ["One-click findings capture", "Formatted APA 7th write-ups", "Export to TXT or Markdown", "Clean clipboard copying"]
    },
  ];

  const handleLoadSample = () => {
    const sample = getSampleDataset();
    setScoringData(sample);
    go("scoring");
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: 24 }}>
      {/* Hero Section */}
      <div className="card-box" style={{ padding: "36px 32px", background: "linear-gradient(135deg, #FFFFFF 0%, #F0FDFA 100%)", borderColor: "#CCFBF1", marginBottom: 28, position: "relative", overflow: "hidden" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 14px", background: "#CCFBF1", borderRadius: 20, color: TEAL_DARK, fontSize: 12, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 16 }}>
          <Sparkles size={14} /> Research & Psychometrics Suite
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: "#0F172A", margin: "0 0 12px", letterSpacing: "-0.025em" }}>
          Simplify Questionnaire Scoring & Statistical Analysis
        </h1>
        <p style={{ fontSize: 15, color: "#475569", maxWidth: 640, margin: "0 0 24px", lineHeight: 1.6 }}>
          An all-in-one workspace designed for psychology researchers, academics, and students. Score survey scales, map response words to numbers, run tests, and generate APA-ready reports.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <button
            onClick={() => go("scoring")}
            className="btn-primary"
            style={{ padding: "12px 24px", fontSize: 14 }}
          >
            Get Started with Scoring <ArrowRight size={16} />
          </button>
          <button
            onClick={handleLoadSample}
            className="btn-ghost"
            style={{ padding: "11px 20px", fontSize: 14 }}
          >
            <Database size={15} color={TEAL} /> Try with Sample Survey Data
          </button>
        </div>
      </div>

      {/* Main Tool Cards Grid */}
      <div style={{ marginBottom: 14 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: "#0F172A", marginBottom: 14 }}>Core Modules</h2>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18, marginBottom: 32 }}>
        {tools.map((it) => (
          <div
            key={it.id}
            className="feature-card"
            onClick={() => go(it.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && go(it.id)}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: it.badgeBg, display: "flex", alignItems: "center", justifyContent: "center", color: it.badgeColor }}>
                <it.icon size={22} />
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: it.badgeBg, color: it.badgeColor }}>
                {it.badge}
              </span>
            </div>

            <h3 style={{ fontSize: 17, fontWeight: 700, color: "#0F172A", margin: "0 0 8px" }}>{it.title}</h3>
            <p style={{ fontSize: 13, color: "#475569", margin: "0 0 16px", lineHeight: 1.5 }}>{it.desc}</p>

            <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: 14, marginTop: "auto" }}>
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                {it.features.map((feat, idx) => (
                  <li key={idx} style={{ fontSize: 12, color: "#64748B", display: "flex", alignItems: "center", gap: 6 }}>
                    <CheckCircle2 size={13} color={TEAL} /> {feat}
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: it.badgeColor }}>
              Launch {it.title} <ArrowRight size={14} />
            </div>
          </div>
        ))}
      </div>

      {/* Workflow Summary Card */}
      <div className="card-box" style={{ background: "#FFFFFF", padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Layers size={18} color={TEAL_DARK} />
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0F172A", margin: 0 }}>Standard Research Workflow</h3>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          <div style={{ padding: 14, background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0" }}>
            <div style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, color: TEAL, marginBottom: 4 }}>01 / UPLOAD</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A", marginBottom: 2 }}>Import Raw Spreadsheet</div>
            <div style={{ fontSize: 12, color: "#64748B" }}>Excel (.xlsx) or CSV data with column headers.</div>
          </div>
          <div style={{ padding: 14, background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0" }}>
            <div style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, color: TEAL, marginBottom: 4 }}>02 / MAP & REVERSE</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A", marginBottom: 2 }}>Define Subscales</div>
            <div style={{ fontSize: 12, color: "#64748B" }}>Assign item columns, reverse codes, and value scales.</div>
          </div>
          <div style={{ padding: 14, background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0" }}>
            <div style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, color: TEAL, marginBottom: 4 }}>03 / STATS</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A", marginBottom: 2 }}>Analyze Hypotheses</div>
            <div style={{ fontSize: 12, color: "#64748B" }}>Execute t-tests, ANOVA, regression, or correlations.</div>
          </div>
          <div style={{ padding: 14, background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0" }}>
            <div style={{ fontFamily: mono, fontSize: 11, fontWeight: 700, color: TEAL, marginBottom: 4 }}>04 / REPORT</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A", marginBottom: 2 }}>Export Write-ups</div>
            <div style={{ fontSize: 12, color: "#64748B" }}>Collect generated APA sentences in one document.</div>
          </div>
        </div>
      </div>
    </div>
  );
}