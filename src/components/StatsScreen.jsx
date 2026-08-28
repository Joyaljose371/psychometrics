// src/components/StatsScreen.jsx
import React, { useState } from "react";
import {
  Upload, AlertTriangle, FileText, Calculator, Copy, Check, Sparkles,
  ArrowRight, Info, Layers, CheckCircle2, TrendingUp, BarChart2, GitCompare
} from "lucide-react";
import {
  inputStyle, TEAL, TEAL_DARK, TEAL_BG,
  INDIGO, INDIGO_BG, GOLD, GOLD_BG, RUST, RUST_BG, EMERALD, EMERALD_BG,
  LINE, mono, shadowSm, shadowMd
} from "../styles/theme";
import {
  readWorkbook, tTestIndependent, tTestPaired, oneWayAnova, pearson, chiSquareTest,
  mannWhitneyU, wilcoxonSignedRank, kruskalWallis, spearman, linearRegression, fmt, pfmt
} from "../utils/stats";

export default function StatsScreen({ scoredAvailable, sharedData, addToReport, notify }) {
  const [source, setSource] = useState(scoredAvailable ? "scored" : "own");
  const [fileName, setFileName] = useState(null);
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [test, setTest] = useState("indep-t");
  const [outcome, setOutcome] = useState("");
  const [group, setGroup] = useState("");
  const [colA, setColA] = useState("");
  const [colB, setColB] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const activeCols = source === "scored" ? sharedData.scoredColumns || [] : columns;
  const activeRows = source === "scored" ? sharedData.scoredRows || [] : rows;

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setResult(null);
    readWorkbook(
      file,
      (cols, json, name) => {
        setColumns(cols);
        setRows(json);
        setFileName(name);
        if (notify) notify(`Imported ${cols.length} variables from ${name}`);
      },
      (m) => setError(m)
    );
  };

  const numericVals = (col) => activeRows.map((r) => Number(r[col])).filter((v) => !Number.isNaN(v));

  // STATISTICAL CALCULATIONS - STRICTLY PRESERVED AS ORIGINAL
  const run = () => {
    setError("");
    setResult(null);
    try {
      if (test === "indep-t") {
        if (!group || !outcome) { setError("Please select both a grouping column and an outcome column."); return; }
        const groups = {};
        activeRows.forEach((r) => {
          const g = r[group];
          const v = Number(r[outcome]);
          if (g === null || g === undefined || Number.isNaN(v)) return;
          (groups[g] = groups[g] || []).push(v);
        });
        const keys = Object.keys(groups);
        if (keys.length !== 2) {
          setError(`The grouping column needs exactly 2 categories — found ${keys.length} (${keys.join(", ")}).`);
          return;
        }
        const res = tTestIndependent(groups[keys[0]], groups[keys[1]]);
        setResult({
          type: "Independent-samples t-test",
          stat: `t(${res.df}) = ${fmt(res.t)}`,
          p: res.p,
          extra: `Cohen's d = ${fmt(res.d)}`,
          m1: `${keys[0]}: M = ${fmt(res.m1, 2)} (n = ${res.n1})`,
          m2: `${keys[1]}: M = ${fmt(res.m2, 2)} (n = ${res.n2})`,
          apa: `An independent-samples t-test showed that ${outcome} for "${keys[0]}" (M = ${fmt(res.m1, 2)}) and "${keys[1]}" (M = ${fmt(res.m2, 2)}) ${res.p < .05 ? "differed significantly" : "did not differ significantly"}, t(${res.df}) = ${fmt(res.t)}, p ${pfmt(res.p)}, d = ${fmt(res.d)}.`
        });
      } else if (test === "paired-t") {
        if (!colA || !colB) { setError("Please select both Column A and Column B."); return; }
        const a = numericVals(colA), b = numericVals(colB);
        const n = Math.min(a.length, b.length);
        if (n < 2) { setError("Not enough valid paired numeric rows to run a paired t-test."); return; }
        const res = tTestPaired(a.slice(0, n), b.slice(0, n));
        setResult({
          type: "Paired-samples t-test",
          stat: `t(${res.df}) = ${fmt(res.t)}`,
          p: res.p,
          extra: `Mean difference = ${fmt(res.meanDiff)}`,
          apa: `A paired-samples t-test showed that scores ${res.p < .05 ? "changed significantly" : "did not change significantly"} from ${colA} to ${colB}, t(${res.df}) = ${fmt(res.t)}, p ${pfmt(res.p)}.`
        });
      } else if (test === "anova") {
        if (!group || !outcome) { setError("Please select both a grouping column and an outcome column."); return; }
        const groups = {};
        activeRows.forEach((r) => {
          const g = r[group];
          const v = Number(r[outcome]);
          if (g === null || g === undefined || Number.isNaN(v)) return;
          (groups[g] = groups[g] || []).push(v);
        });
        const keys = Object.keys(groups);
        if (keys.length < 3) {
          setError(`One-way ANOVA needs 3 or more groups — found ${keys.length}. Use a t-test for 2 groups.`);
          return;
        }
        const res = oneWayAnova(keys.map((k) => groups[k]));
        setResult({
          type: "One-way ANOVA",
          stat: `F(${res.dfB}, ${res.dfW}) = ${fmt(res.f)}`,
          p: res.p,
          extra: `η² = ${fmt(res.eta2)}`,
          apa: `A one-way ANOVA showed a ${res.p < .05 ? "significant" : "non-significant"} effect of ${group} on ${outcome}, F(${res.dfB}, ${res.dfW}) = ${fmt(res.f)}, p ${pfmt(res.p)}, η² = ${fmt(res.eta2)}.`
        });
      } else if (test === "correlation") {
        if (!colA || !colB) { setError("Please select both Column A and Column B."); return; }
        const a = numericVals(colA), b = numericVals(colB);
        const n = Math.min(a.length, b.length);
        if (n < 3) { setError("Need at least 3 pairs of numeric data for correlation."); return; }
        const res = pearson(a.slice(0, n), b.slice(0, n));
        setResult({
          type: "Pearson correlation",
          stat: `r(${res.df}) = ${fmt(res.r)}`,
          p: res.p,
          extra: `n = ${res.n}`,
          apa: `There was a ${res.p < .05 ? "significant" : "non-significant"} correlation between ${colA} and ${colB}, r(${res.df}) = ${fmt(res.r)}, p ${pfmt(res.p)}.`
        });
      } else if (test === "chi2") {
        if (!colA || !colB) { setError("Please select both categorical columns."); return; }
        const res = chiSquareTest(activeRows, colA, colB);
        setResult({
          type: "Chi-square test of independence",
          stat: `χ²(${res.df}) = ${fmt(res.chi2)}`,
          p: res.p,
          extra: `Cramér's V = ${fmt(res.v)}`,
          apa: `A chi-square test of independence showed a ${res.p < .05 ? "significant" : "non-significant"} association between ${colA} and ${colB}, χ²(${res.df}) = ${fmt(res.chi2)}, p ${pfmt(res.p)}, V = ${fmt(res.v)}.`
        });
      } else if (test === "mannwhitney") {
        if (!group || !outcome) { setError("Please select both a grouping column and an outcome column."); return; }
        const groups = {};
        activeRows.forEach((r) => {
          const g = r[group];
          const v = Number(r[outcome]);
          if (g === null || g === undefined || Number.isNaN(v)) return;
          (groups[g] = groups[g] || []).push(v);
        });
        const keys = Object.keys(groups);
        if (keys.length !== 2) {
          setError(`Mann-Whitney needs exactly 2 groups — found ${keys.length}.`);
          return;
        }
        const res = mannWhitneyU(groups[keys[0]], groups[keys[1]]);
        setResult({
          type: "Mann-Whitney U test",
          stat: `U = ${fmt(res.U, 1)}`,
          p: res.p,
          extra: `z = ${fmt(res.z, 2)}`,
          apa: `A Mann-Whitney U test showed that ${outcome} ${res.p < .05 ? "differed significantly" : "did not differ significantly"} between "${keys[0]}" and "${keys[1]}", U = ${fmt(res.U, 1)}, z = ${fmt(res.z, 2)}, p ${pfmt(res.p)}.`
        });
      } else if (test === "wilcoxon") {
        if (!colA || !colB) { setError("Please select both Column A and Column B."); return; }
        const a = numericVals(colA), b = numericVals(colB), n = Math.min(a.length, b.length);
        const res = wilcoxonSignedRank(a.slice(0, n), b.slice(0, n));
        setResult({
          type: "Wilcoxon signed-rank test",
          stat: `W = ${fmt(res.W, 1)}`,
          p: res.p,
          extra: `z = ${fmt(res.z, 2)}`,
          apa: `A Wilcoxon signed-rank test showed that scores ${res.p < .05 ? "changed significantly" : "did not change significantly"} from ${colA} to ${colB}, W = ${fmt(res.W, 1)}, z = ${fmt(res.z, 2)}, p ${pfmt(res.p)}.`
        });
      } else if (test === "kruskal") {
        if (!group || !outcome) { setError("Please select both a grouping column and an outcome column."); return; }
        const groups = {};
        activeRows.forEach((r) => {
          const g = r[group];
          const v = Number(r[outcome]);
          if (g === null || g === undefined || Number.isNaN(v)) return;
          (groups[g] = groups[g] || []).push(v);
        });
        const keys = Object.keys(groups);
        if (keys.length < 3) {
          setError(`Kruskal-Wallis needs 3 or more groups — found ${keys.length}. Use Mann-Whitney for 2 groups.`);
          return;
        }
        const res = kruskalWallis(keys.map((k) => groups[k]));
        setResult({
          type: "Kruskal-Wallis test",
          stat: `H(${res.df}) = ${fmt(res.H)}`,
          p: res.p,
          extra: `k = ${keys.length} groups`,
          apa: `A Kruskal-Wallis test showed a ${res.p < .05 ? "significant" : "non-significant"} effect of ${group} on ${outcome}, H(${res.df}) = ${fmt(res.H)}, p ${pfmt(res.p)}.`
        });
      } else if (test === "spearman") {
        if (!colA || !colB) { setError("Please select both Column A and Column B."); return; }
        const a = numericVals(colA), b = numericVals(colB), n = Math.min(a.length, b.length);
        const res = spearman(a.slice(0, n), b.slice(0, n));
        setResult({
          type: "Spearman rank correlation",
          stat: `rs(${res.df}) = ${fmt(res.r)}`,
          p: res.p,
          extra: `n = ${n}`,
          apa: `There was a ${res.p < .05 ? "significant" : "non-significant"} rank correlation between ${colA} and ${colB}, rs(${res.df}) = ${fmt(res.r)}, p ${pfmt(res.p)}.`
        });
      } else if (test === "regression") {
        if (!colA || !colB) { setError("Please select both Predictor (A) and Outcome (B)."); return; }
        const a = numericVals(colA), b = numericVals(colB), n = Math.min(a.length, b.length);
        const res = linearRegression(a.slice(0, n), b.slice(0, n));
        setResult({
          type: "Simple linear regression",
          stat: `b = ${fmt(res.b1)}, R² = ${fmt(res.r2)}`,
          p: res.pB1,
          extra: `F(1, ${res.dfE}) = ${fmt(res.F)}`,
          apa: `A simple linear regression showed that ${colA} ${res.pB1 < .05 ? "significantly predicted" : "did not significantly predict"} ${colB}, b = ${fmt(res.b1)}, t(${res.dfE}) = ${fmt(res.tB1)}, p ${pfmt(res.pB1)}, R² = ${fmt(res.r2)}.`
        });
      }
      if (notify) notify("Statistical test completed successfully!");
    } catch {
      setError("Could not run that test on these columns — verify that outcomes are numeric and grouping variables contain valid distinct categories.");
    }
  };

  const copyApa = () => {
    if (!result?.apa) return;
    navigator.clipboard.writeText(result.apa);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    if (notify) notify("APA write-up copied to clipboard!");
  };

  const handleAddToReport = () => {
    if (!result) return;
    addToReport({
      title: `${result.type}: ${needsGroupOutcome ? `${outcome} by ${group}` : `${colA} & ${colB}`}`,
      content: `Result: ${result.stat} | p ${pfmt(result.p)} | ${result.extra}\n\nAPA Write-up:\n${result.apa}`
    });
    if (notify) notify("Test results added to Report Builder!");
  };

  const needsGroupOutcome = ["indep-t", "anova", "mannwhitney", "kruskal"].includes(test);
  const needsTwoCols = ["paired-t", "correlation", "chi2", "wilcoxon", "spearman", "regression"].includes(test);

  const testCategories = [
    {
      group: "Parametric Tests (Continuous / Normal)",
      tests: [
        { id: "indep-t", name: "Independent-Samples t-Test", desc: "Compare means between 2 independent groups" },
        { id: "paired-t", name: "Paired-Samples t-Test", desc: "Compare pre/post or repeated measures" },
        { id: "anova", name: "One-Way ANOVA", desc: "Compare means across 3 or more groups" },
        { id: "correlation", name: "Pearson Correlation (r)", desc: "Measure linear association between 2 continuous variables" },
        { id: "regression", name: "Simple Linear Regression", desc: "Predict outcome (Y) from predictor (X)" }
      ]
    },
    {
      group: "Non-Parametric Tests (Rank-based / Ordinal)",
      tests: [
        { id: "mannwhitney", name: "Mann-Whitney U Test", desc: "Compare medians/ranks between 2 independent groups" },
        { id: "wilcoxon", name: "Wilcoxon Signed-Rank", desc: "Compare paired or repeated ordinal scores" },
        { id: "kruskal", name: "Kruskal-Wallis Test", desc: "Compare ranks across 3 or more groups" },
        { id: "spearman", name: "Spearman Rank Correlation (rs)", desc: "Monotonic association between ordinal or skewed variables" }
      ]
    },
    {
      group: "Categorical Tests",
      tests: [
        { id: "chi2", name: "Chi-Square Test of Independence (χ²)", desc: "Test association between 2 categorical variables" }
      ]
    }
  ];

  return (
    <div className="animate-fade-in">
      {/* Source Selector Card */}
      <div className="card-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "#0F172A" }}>Data Source for Statistical Analysis</h2>
            <p style={{ fontSize: 13, color: "#64748B", margin: "4px 0 0" }}>Choose whether to analyze scored survey outputs or an imported external dataset.</p>
          </div>

          {scoredAvailable && (
            <div style={{ display: "flex", gap: 6, background: "#F1F5F9", padding: 4, borderRadius: 10 }}>
              <button
                onClick={() => { setSource("scored"); setResult(null); }}
                className="btn-ghost"
                style={{
                  border: "none",
                  boxShadow: source === "scored" ? shadowSm : "none",
                  background: source === "scored" ? "#FFFFFF" : "transparent",
                  color: source === "scored" ? TEAL_DARK : "#64748B",
                  fontWeight: source === "scored" ? 700 : 500,
                  fontSize: 13,
                  padding: "7px 16px"
                }}
              >
                Use Scored Survey Data
              </button>
              <button
                onClick={() => { setSource("own"); setResult(null); }}
                className="btn-ghost"
                style={{
                  border: "none",
                  boxShadow: source === "own" ? shadowSm : "none",
                  background: source === "own" ? "#FFFFFF" : "transparent",
                  color: source === "own" ? TEAL_DARK : "#64748B",
                  fontWeight: source === "own" ? 700 : 500,
                  fontSize: 13,
                  padding: "7px 16px"
                }}
              >
                Upload Separate Dataset
              </button>
            </div>
          )}
        </div>

        {source === "own" && (
          <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <label className="btn-primary" style={{ cursor: "pointer" }}>
              <Upload size={16} /> Choose Dataset (.xlsx, .csv)
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} style={{ display: "none" }} />
            </label>
            {fileName && (
              <span style={{ fontSize: 13, color: "#0F172A", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6 }}>
                <CheckCircle2 size={16} color={TEAL} /> {fileName} ({rows.length} rows, {columns.length} columns)
              </span>
            )}
          </div>
        )}

        {source === "scored" && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: TEAL_BG, borderRadius: 10, border: "1px solid #CCFBF1", fontSize: 13, color: TEAL_DARK, fontWeight: 500 }}>
            <CheckCircle2 size={16} color={TEAL} />
            <span>Active scored dataset with <strong>{(sharedData.scoredRows || []).length} respondents</strong> and <strong>{(sharedData.scoredColumns || []).length} variables</strong> ready for testing.</span>
          </div>
        )}

        {error && (
          <div style={{ marginTop: 14, padding: "12px 16px", borderRadius: 10, background: RUST_BG, border: `1px solid ${RUST}`, display: "flex", gap: 10, alignItems: "center", color: RUST, fontSize: 13.5, fontWeight: 600 }}>
            <AlertTriangle size={17} /> {error}
          </div>
        )}
      </div>

      {activeCols.length > 0 ? (
        <div className="card-box" style={{ padding: 24 }}>
          {/* Test Catalog Picker */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "#0F172A" }}>Select Statistical Test</h3>
              <span style={{ fontSize: 12, color: "#64748B" }}>Select hypothesis test type</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
              {testCategories.map((cat, cIdx) => (
                <div key={cIdx} style={{ background: "#F8FAFC", borderRadius: 12, padding: 14, border: "1px solid #E2E8F0" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>
                    {cat.group}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {cat.tests.map((t) => {
                      const isSelected = test === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => { setTest(t.id); setResult(null); setError(""); }}
                          style={{
                            textAlign: "left",
                            padding: "10px 12px",
                            borderRadius: 8,
                            border: `1px solid ${isSelected ? TEAL : "#E2E8F0"}`,
                            background: isSelected ? "#F0FDFA" : "#FFFFFF",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                            display: "block",
                            width: "100%"
                          }}
                        >
                          <div style={{ fontSize: 13, fontWeight: isSelected ? 700 : 600, color: isSelected ? TEAL_DARK : "#0F172A", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <span>{t.name}</span>
                            {isSelected && <Check size={14} color={TEAL} />}
                          </div>
                          <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 3 }}>{t.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Variable Selection Form */}
          <div style={{ padding: 18, background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0", marginBottom: 22 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 14px", color: "#0F172A" }}>
              Configure Variables for {testCategories.flatMap(c => c.tests).find(t => t.id === test)?.name}
            </h4>

            {needsGroupOutcome && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    Grouping Variable (Categorical)
                  </label>
                  <select
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                    style={{ ...inputStyle, width: "100%", fontWeight: 600 }}
                  >
                    <option value="">Select Grouping Column…</option>
                    {activeCols.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    Outcome Variable (Numeric Continuous)
                  </label>
                  <select
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    style={{ ...inputStyle, width: "100%", fontWeight: 600 }}
                  >
                    <option value="">Select Outcome Column…</option>
                    {activeCols.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {needsTwoCols && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    {test === "regression" ? "Predictor Variable (X)" : "Variable 1 / Column A"}
                  </label>
                  <select
                    value={colA}
                    onChange={(e) => setColA(e.target.value)}
                    style={{ ...inputStyle, width: "100%", fontWeight: 600 }}
                  >
                    <option value="">Select Column…</option>
                    {activeCols.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    {test === "regression" ? "Outcome Variable (Y)" : "Variable 2 / Column B"}
                  </label>
                  <select
                    value={colB}
                    onChange={(e) => setColB(e.target.value)}
                    style={{ ...inputStyle, width: "100%", fontWeight: 600 }}
                  >
                    <option value="">Select Column…</option>
                    {activeCols.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div style={{ marginTop: 18 }}>
              <button
                onClick={run}
                className="btn-primary"
                style={{ padding: "11px 24px", fontSize: 14 }}
              >
                <Calculator size={16} /> Run Statistical Test
              </button>
            </div>
          </div>

          {/* Results Display */}
          {result && (
            <div className="card-box" style={{ padding: 22, border: "1px solid #CCFBF1", background: "linear-gradient(135deg, #FFFFFF 0%, #F0FDFA 100%)", boxShadow: shadowMd, marginBottom: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Sparkles size={18} color={TEAL} />
                  <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0, color: "#0F172A" }}>{result.type}</h3>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={copyApa} className="btn-ghost" style={{ fontSize: 12, padding: "6px 12px" }}>
                    {copied ? <Check size={13} color={TEAL} /> : <Copy size={13} />}
                    {copied ? "Copied APA!" : "Copy APA Write-up"}
                  </button>
                  <button onClick={handleAddToReport} className="btn-ghost" style={{ fontSize: 12, padding: "6px 12px", color: TEAL_DARK, borderColor: "#CCFBF1", background: "#FFFFFF" }}>
                    <FileText size={13} /> Add to Report
                  </button>
                </div>
              </div>

              {/* Stat Metric Badges */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                <div style={{ padding: "10px 16px", background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 10, boxShadow: shadowSm }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Test Statistic</div>
                  <div style={{ fontFamily: mono, fontSize: 17, fontWeight: 700, color: "#0F172A", marginTop: 2 }}>
                    {result.stat}
                  </div>
                </div>

                <div style={{ padding: "10px 16px", background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 10, boxShadow: shadowSm }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Significance (p-value)</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                    <span style={{ fontFamily: mono, fontSize: 17, fontWeight: 700, color: result.p < .05 ? TEAL_DARK : "#64748B" }}>
                      p {pfmt(result.p)}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 12, background: result.p < .05 ? EMERALD_BG : "#F1F5F9", color: result.p < .05 ? EMERALD : "#64748B" }}>
                      {result.p < .001 ? "p < .001 (Highly Sig.)" : result.p < .05 ? "p < .05 (Significant)" : "Not Significant"}
                    </span>
                  </div>
                </div>

                <div style={{ padding: "10px 16px", background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 10, boxShadow: shadowSm }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Effect Size / Details</div>
                  <div style={{ fontFamily: mono, fontSize: 15, fontWeight: 700, color: "#0F172A", marginTop: 4 }}>
                    {result.extra}
                  </div>
                </div>
              </div>

              {/* Group Means breakdown if independent t-test */}
              {result.m1 && result.m2 && (
                <div style={{ display: "flex", gap: 12, marginBottom: 16, fontSize: 13, color: "#475569", fontFamily: mono }}>
                  <span style={{ padding: "5px 10px", background: "#FFFFFF", borderRadius: 6, border: `1px solid ${LINE}` }}>{result.m1}</span>
                  <span style={{ padding: "5px 10px", background: "#FFFFFF", borderRadius: 6, border: `1px solid ${LINE}` }}>{result.m2}</span>
                </div>
              )}

              {/* Formatted APA Writeup */}
              <div style={{ background: "#FFFFFF", borderRadius: 12, padding: "16px 18px", border: "1px solid #CCFBF1", borderLeft: `4px solid ${TEAL}` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: TEAL_DARK, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>
                  Standard APA 7th Edition Write-Up:
                </div>
                <div style={{ fontSize: 14, color: "#0F172A", lineHeight: 1.6, fontStyle: "normal" }}>
                  {result.apa}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="card-box" style={{ textAlign: "center", padding: "48px 24px" }}>
          <Calculator size={36} color="#94A3B8" style={{ marginBottom: 12 }} />
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0F172A", margin: "0 0 6px" }}>No Dataset Active</h3>
          <p style={{ fontSize: 13, color: "#64748B", maxWidth: 420, margin: "0 auto 16px" }}>
            Score your survey questionnaire in the <strong>Scoring</strong> module, or upload an existing Excel/CSV spreadsheet above to start testing.
          </p>
        </div>
      )}
    </div>
  );
}