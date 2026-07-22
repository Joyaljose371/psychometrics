// src/components/StatsScreen.jsx
import React, { useState } from "react";
import { Upload, AlertTriangle, FileText } from "lucide-react";
import { card, btnPrimary, btnGhost, inputStyle, TEAL, RUST, LINE, mono } from "../styles/theme";
import {
  readWorkbook, tTestIndependent, tTestPaired, oneWayAnova, pearson, chiSquareTest,
  mannWhitneyU, wilcoxonSignedRank, kruskalWallis, spearman, linearRegression, fmt, pfmt
} from "../utils/stats";

export default function StatsScreen({ scoredAvailable, sharedData, addToReport }) {
  const [source, setSource] = useState(scoredAvailable ? "scored" : "own");
  const [fileName, setFileName] = useState(null);
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [test, setTest] = useState("indep-t");
  const [outcome, setOutcome] = useState(""); const [group, setGroup] = useState("");
  const [colA, setColA] = useState(""); const [colB, setColB] = useState("");
  const [result, setResult] = useState(null);

  const activeCols = source === "scored" ? sharedData.scoredColumns || [] : columns;
  const activeRows = source === "scored" ? sharedData.scoredRows || [] : rows;

  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    setError(""); setResult(null);
    readWorkbook(file, (cols, json, name) => { setColumns(cols); setRows(json); setFileName(name); }, (m) => setError(m));
  };

  const numericVals = (col) => activeRows.map((r) => Number(r[col])).filter((v) => !Number.isNaN(v));

  const run = () => {
    setError(""); setResult(null);
    try {
      if (test === "indep-t") {
        const groups = {};
        activeRows.forEach((r) => { const g = r[group]; const v = Number(r[outcome]); if (g === null || Number.isNaN(v)) return; (groups[g] = groups[g] || []).push(v); });
        const keys = Object.keys(groups);
        if (keys.length !== 2) { setError(`The grouping column needs exactly 2 categories — found ${keys.length}.`); return; }
        const res = tTestIndependent(groups[keys[0]], groups[keys[1]]);
        setResult({ type: "Independent-samples t-test", stat: `t(${res.df}) = ${fmt(res.t)}`, p: res.p, extra: `Cohen's d = ${fmt(res.d)}`,
          apa: `An independent-samples t-test showed that ${outcome} for "${keys[0]}" (M = ${fmt(res.m1, 2)}) and "${keys[1]}" (M = ${fmt(res.m2, 2)}) ${res.p < .05 ? "differed significantly" : "did not differ significantly"}, t(${res.df}) = ${fmt(res.t)}, p ${pfmt(res.p)}, d = ${fmt(res.d)}.` });
      } else if (test === "paired-t") {
        const a = numericVals(colA), b = numericVals(colB);
        const n = Math.min(a.length, b.length);
        const res = tTestPaired(a.slice(0, n), b.slice(0, n));
        setResult({ type: "Paired-samples t-test", stat: `t(${res.df}) = ${fmt(res.t)}`, p: res.p, extra: `Mean difference = ${fmt(res.meanDiff)}`,
          apa: `A paired-samples t-test showed that scores ${res.p < .05 ? "changed significantly" : "did not change significantly"} from ${colA} to ${colB}, t(${res.df}) = ${fmt(res.t)}, p ${pfmt(res.p)}.` });
      } else if (test === "anova") {
        const groups = {};
        activeRows.forEach((r) => { const g = r[group]; const v = Number(r[outcome]); if (g === null || Number.isNaN(v)) return; (groups[g] = groups[g] || []).push(v); });
        const keys = Object.keys(groups);
        if (keys.length < 3) { setError("One-way ANOVA needs 3 or more groups — use a t-test for 2 groups."); return; }
        const res = oneWayAnova(keys.map((k) => groups[k]));
        setResult({ type: "One-way ANOVA", stat: `F(${res.dfB}, ${res.dfW}) = ${fmt(res.f)}`, p: res.p, extra: `η² = ${fmt(res.eta2)}`,
          apa: `A one-way ANOVA showed a ${res.p < .05 ? "significant" : "non-significant"} effect of ${group} on ${outcome}, F(${res.dfB}, ${res.dfW}) = ${fmt(res.f)}, p ${pfmt(res.p)}, η² = ${fmt(res.eta2)}.` });
      } else if (test === "correlation") {
        const a = numericVals(colA), b = numericVals(colB);
        const n = Math.min(a.length, b.length);
        const res = pearson(a.slice(0, n), b.slice(0, n));
        setResult({ type: "Pearson correlation", stat: `r(${res.df}) = ${fmt(res.r)}`, p: res.p, extra: `n = ${res.n}`,
          apa: `There was a ${res.p < .05 ? "significant" : "non-significant"} correlation between ${colA} and ${colB}, r(${res.df}) = ${fmt(res.r)}, p ${pfmt(res.p)}.` });
      } else if (test === "chi2") {
        const res = chiSquareTest(activeRows, colA, colB);
        setResult({ type: "Chi-square test of independence", stat: `χ²(${res.df}) = ${fmt(res.chi2)}`, p: res.p, extra: `Cramér's V = ${fmt(res.v)}`,
          apa: `A chi-square test of independence showed a ${res.p < .05 ? "significant" : "non-significant"} association between ${colA} and ${colB}, χ²(${res.df}) = ${fmt(res.chi2)}, p ${pfmt(res.p)}, V = ${fmt(res.v)}.` });
      } else if (test === "mannwhitney") {
        const groups = {};
        activeRows.forEach((r) => { const g = r[group]; const v = Number(r[outcome]); if (g === null || Number.isNaN(v)) return; (groups[g] = groups[g] || []).push(v); });
        const keys = Object.keys(groups);
        if (keys.length !== 2) { setError(`Mann-Whitney needs exactly 2 groups — found ${keys.length}.`); return; }
        const res = mannWhitneyU(groups[keys[0]], groups[keys[1]]);
        setResult({ type: "Mann-Whitney U test", stat: `U = ${fmt(res.U, 1)}`, p: res.p, extra: `z = ${fmt(res.z, 2)}`,
          apa: `A Mann-Whitney U test showed that ${outcome} ${res.p < .05 ? "differed significantly" : "did not differ significantly"} between "${keys[0]}" and "${keys[1]}", U = ${fmt(res.U, 1)}, z = ${fmt(res.z, 2)}, p ${pfmt(res.p)}.` });
      } else if (test === "wilcoxon") {
        const a = numericVals(colA), b = numericVals(colB), n = Math.min(a.length, b.length);
        const res = wilcoxonSignedRank(a.slice(0, n), b.slice(0, n));
        setResult({ type: "Wilcoxon signed-rank test", stat: `W = ${fmt(res.W, 1)}`, p: res.p, extra: `z = ${fmt(res.z, 2)}`,
          apa: `A Wilcoxon signed-rank test showed that scores ${res.p < .05 ? "changed significantly" : "did not change significantly"} from ${colA} to ${colB}, W = ${fmt(res.W, 1)}, z = ${fmt(res.z, 2)}, p ${pfmt(res.p)}.` });
      } else if (test === "kruskal") {
        const groups = {};
        activeRows.forEach((r) => { const g = r[group]; const v = Number(r[outcome]); if (g === null || Number.isNaN(v)) return; (groups[g] = groups[g] || []).push(v); });
        const keys = Object.keys(groups);
        if (keys.length < 3) { setError("Kruskal-Wallis needs 3 or more groups — use Mann-Whitney for 2."); return; }
        const res = kruskalWallis(keys.map((k) => groups[k]));
        setResult({ type: "Kruskal-Wallis test", stat: `H(${res.df}) = ${fmt(res.H)}`, p: res.p, extra: `k = ${keys.length} groups`,
          apa: `A Kruskal-Wallis test showed a ${res.p < .05 ? "significant" : "non-significant"} effect of ${group} on ${outcome}, H(${res.df}) = ${fmt(res.H)}, p ${pfmt(res.p)}.` });
      } else if (test === "spearman") {
        const a = numericVals(colA), b = numericVals(colB), n = Math.min(a.length, b.length);
        const res = spearman(a.slice(0, n), b.slice(0, n));
        setResult({ type: "Spearman rank correlation", stat: `rs(${res.df}) = ${fmt(res.r)}`, p: res.p, extra: `n = ${n}`,
          apa: `There was a ${res.p < .05 ? "significant" : "non-significant"} rank correlation between ${colA} and ${colB}, rs(${res.df}) = ${fmt(res.r)}, p ${pfmt(res.p)}.` });
      } else if (test === "regression") {
        const a = numericVals(colA), b = numericVals(colB), n = Math.min(a.length, b.length);
        const res = linearRegression(a.slice(0, n), b.slice(0, n));
        setResult({ type: "Simple linear regression", stat: `b = ${fmt(res.b1)}, R² = ${fmt(res.r2)}`, p: res.pB1, extra: `F(1, ${res.dfE}) = ${fmt(res.F)}`,
          apa: `A simple linear regression showed that ${colA} ${res.pB1 < .05 ? "significantly predicted" : "did not significantly predict"} ${colB}, b = ${fmt(res.b1)}, t(${res.dfE}) = ${fmt(res.tB1)}, p ${pfmt(res.pB1)}, R² = ${fmt(res.r2)}.` });
      }
    } catch { setError("Could not run that test on these columns — check they contain the right kind of data (numeric outcome, categorical group)."); }
  };

  const needsGroupOutcome = ["indep-t", "anova", "mannwhitney", "kruskal"].includes(test);
  const needsTwoCols = ["paired-t", "correlation", "chi2", "wilcoxon", "spearman", "regression"].includes(test);

  return (
    <div>
      <div style={card}>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          {scoredAvailable && (
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setSource("scored")} style={{ ...btnGhost, background: source === "scored" ? "#E8F2F1" : "transparent", borderColor: source === "scored" ? TEAL : LINE }}>Use scored data</button>
              <button onClick={() => setSource("own")} style={{ ...btnGhost, background: source === "own" ? "#E8F2F1" : "transparent", borderColor: source === "own" ? TEAL : LINE }}>Upload separate data</button>
            </div>
          )}
          {source === "own" && (
            <label style={{ ...btnPrimary, background: TEAL, cursor: "pointer" }}>
              <Upload size={16} /> Upload data file
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} style={{ display: "none" }} />
            </label>
          )}
          {source === "own" && fileName && <span style={{ fontSize: 13, color: "#4B5A55" }}>{fileName} · {rows.length} rows</span>}
          {source === "scored" && <span style={{ fontSize: 13, color: "#4B5A55" }}>Using {(sharedData.scoredRows || []).length} scored respondents</span>}
        </div>
        {error && <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center", color: RUST, fontSize: 13 }}><AlertTriangle size={15} /> {error}</div>}
      </div>

      {activeCols.length > 0 && (
        <div style={card}>
          <div style={{ fontFamily: mono, fontSize: 13, fontWeight: 600, marginBottom: 10, color: "#1E2A32" }}>Choose a test</div>
          <select value={test} onChange={(e) => { setTest(e.target.value); setResult(null); }} style={{ ...inputStyle, marginBottom: 12, width: 300 }}>
            <optgroup label="Parametric">
              <option value="indep-t">Independent-samples t-test (2 groups)</option>
              <option value="paired-t">Paired-samples t-test</option>
              <option value="anova">One-way ANOVA (3+ groups)</option>
              <option value="correlation">Pearson correlation</option>
              <option value="regression">Simple linear regression</option>
            </optgroup>
            <optgroup label="Non-parametric">
              <option value="mannwhitney">Mann-Whitney U (2 groups)</option>
              <option value="wilcoxon">Wilcoxon signed-rank (paired)</option>
              <option value="kruskal">Kruskal-Wallis (3+ groups)</option>
              <option value="spearman">Spearman rank correlation</option>
            </optgroup>
            <optgroup label="Categorical">
              <option value="chi2">Chi-square test of independence</option>
            </optgroup>
          </select>

          {needsGroupOutcome && (
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <label style={{ fontSize: 13, color: "#1E2A32" }}>Grouping column
                <select value={group} onChange={(e) => setGroup(e.target.value)} style={{ ...inputStyle, marginLeft: 6 }}>
                  <option value="">Choose…</option>{activeCols.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label style={{ fontSize: 13, color: "#1E2A32" }}>Outcome column
                <select value={outcome} onChange={(e) => setOutcome(e.target.value)} style={{ ...inputStyle, marginLeft: 6 }}>
                  <option value="">Choose…</option>{activeCols.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
            </div>
          )}
          {needsTwoCols && (
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <label style={{ fontSize: 13, color: "#1E2A32" }}>Column A
                <select value={colA} onChange={(e) => setColA(e.target.value)} style={{ ...inputStyle, marginLeft: 6 }}>
                  <option value="">Choose…</option>{activeCols.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label style={{ fontSize: 13, color: "#1E2A32" }}>Column B
                <select value={colB} onChange={(e) => setColB(e.target.value)} style={{ ...inputStyle, marginLeft: 6 }}>
                  <option value="">Choose…</option>{activeCols.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
            </div>
          )}

          <button onClick={run} style={{ ...btnPrimary, marginTop: 14 }}>Run test</button>
        </div>
      )}

      {result && (
        <div style={card}>
          <div style={{ fontFamily: mono, fontWeight: 600, fontSize: 15, marginBottom: 8, color: "#1E2A32" }}>{result.type}</div>
          <div style={{ display: "flex", gap: 20, fontSize: 14, marginBottom: 10, color: "#1E2A32" }}>
            <span>{result.stat}</span><span>p {pfmt(result.p)}</span><span>{result.extra}</span>
          </div>
          <div style={{ fontSize: 13, color: "#4B5A55", fontStyle: "italic", marginBottom: 12 }}>{result.apa}</div>
          <button onClick={() => addToReport({ title: result.type, content: result.apa })} style={btnGhost}><FileText size={14} /> Add to report</button>
        </div>
      )}
    </div>
  );
}