// src/components/ScoringScreen.jsx
import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import {
  Upload, Plus, Trash2, Download, Save, AlertTriangle, CheckCircle2,
  FileSpreadsheet, FileText, Sparkles, HelpCircle, RotateCcw, ChevronDown,
  ChevronUp, Check, RefreshCw, Layers, Database, ArrowRight
} from "lucide-react";
import {
  btnPrimary, btnGhost, inputStyle, thStyle, tdStyle,
  TEAL, TEAL_DARK, TEAL_BG, GOLD, GOLD_BG, GOLD_BORDER, RUST, RUST_BG,
  EMERALD, LINE, mono, shadowSm, shadowMd
} from "../styles/theme";
import { readWorkbook, mean, sd, fmt } from "../utils/stats";
import { getSampleDataset } from "../utils/sampleData";

function newScale(n) {
  return { id: crypto.randomUUID(), name: `Scale_${n}`, columns: [], valueMap: {}, reverseCols: [], method: "sum", min: 1, max: 5 };
}

export default function ScoringScreen({ data, setData, addToReport, notify }) {
  const { fileName, columns, rows, scales } = data;
  const [error, setError] = useState("");
  const [results, setResults] = useState(data.scoredRows || null);
  const [templates, setTemplates] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const fileInputRef = useRef(null);

  // Template Storage Loader with localStorage fallback
  const loadTemplates = useCallback(async () => {
    try {
      if (window.storage?.list) {
        const res = await window.storage.list("scoring-template:", false);
        setTemplates(res?.keys || []);
      } else {
        const keys = Object.keys(localStorage).filter(k => k.startsWith("scoring-template:"));
        setTemplates(keys);
      }
    } catch {
      setTemplates([]);
    }
  }, []);

  useEffect(() => { loadTemplates(); }, [loadTemplates]);

  const setScales = (fn) => setData((d) => ({ ...d, scales: typeof fn === "function" ? fn(d.scales) : fn }));

  const processFile = (file) => {
    if (!file) return;
    setError("");
    setResults(null);
    readWorkbook(
      file,
      (cols, json, name) => {
        setData({ fileName: name, columns: cols, rows: json, scales: [newScale(1)], scoredRows: null, scoredColumns: null });
        if (notify) notify(`Loaded ${cols.length} columns from ${name}`);
      },
      (msg) => setError(msg)
    );
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleLoadSample = () => {
    const sample = getSampleDataset();
    setData(sample);
    setError("");
    setResults(null);
    if (notify) notify("Sample Survey Dataset loaded successfully!");
  };

  const assignedElsewhere = (col, scaleId) => scales.some((s) => s.id !== scaleId && s.columns.includes(col));

  const toggleColumn = (scaleId, col) => {
    setScales((prev) => prev.map((s) => {
      if (s.id !== scaleId) return s;
      const has = s.columns.includes(col);
      const columns = has ? s.columns.filter((c) => c !== col) : [...s.columns, col];
      const reverseCols = has ? s.reverseCols.filter((c) => c !== col) : s.reverseCols;
      return { ...s, columns, reverseCols };
    }));
    setTimeout(() => detectValues(scaleId), 0);
  };

  const selectAllUnassigned = (scaleId) => {
    setScales((prev) => prev.map((s) => {
      if (s.id !== scaleId) return s;
      const available = columns.filter((c) => !assignedElsewhere(c, scaleId));
      return { ...s, columns: available };
    }));
    setTimeout(() => detectValues(scaleId), 0);
  };

  const clearScaleColumns = (scaleId) => {
    setScales((prev) => prev.map((s) => (s.id === scaleId ? { ...s, columns: [], reverseCols: [], valueMap: {} } : s)));
  };

  const detectValues = (scaleId) => {
    setScales((prev) => prev.map((s) => {
      if (s.id !== scaleId) return s;
      const uniq = new Set();
      rows.forEach((r) => s.columns.forEach((c) => {
        const v = r[c];
        if (v !== null && v !== undefined && String(v).trim() !== "") uniq.add(String(v).trim());
      }));
      const valueMap = { ...s.valueMap };
      let anyNew = false;
      uniq.forEach((v) => {
        if (!(v in valueMap)) {
          const n = Number(v);
          valueMap[v] = Number.isNaN(n) ? "" : n;
          anyNew = true;
        }
      });
      Object.keys(valueMap).forEach((k) => { if (!uniq.has(k)) delete valueMap[k]; });
      const nums = Object.values(valueMap).filter((v) => v !== "" && !Number.isNaN(Number(v))).map(Number);
      const min = nums.length ? Math.min(...nums) : s.min;
      const max = nums.length ? Math.max(...nums) : s.max;
      return anyNew || Object.keys(valueMap).length !== Object.keys(s.valueMap).length
        ? { ...s, valueMap, min, max }
        : { ...s, valueMap };
    }));
  };

  const updateScale = (id, patch) => setScales((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const setValueMapEntry = (scaleId, word, num) => setScales((prev) => prev.map((s) => (s.id === scaleId ? { ...s, valueMap: { ...s.valueMap, [word]: num === "" ? "" : Number(num) } } : s)));
  const toggleReverse = (scaleId, col) => setScales((prev) => prev.map((s) => (s.id === scaleId ? { ...s, reverseCols: s.reverseCols.includes(col) ? s.reverseCols.filter((c) => c !== col) : [...s.reverseCols, col] } : s)));
  const addScale = () => setScales((prev) => [...prev, newScale(prev.length + 1)]);
  const removeScale = (id) => setScales((prev) => prev.filter((s) => s.id !== id));

  const unassigned = useMemo(() => columns.filter((c) => !scales.some((s) => s.columns.includes(c))), [columns, scales]);

  // SCORING LOGIC - STRICTLY PRESERVED AS ORIGINAL
  const compute = () => {
    setError("");
    const bad = scales.find((s) => s.columns.length && Object.values(s.valueMap).some((v) => v === "" || v === undefined));
    if (bad) {
      setError(`"${bad.name}" has a response without a numeric value assigned — please fill in all values before computing.`);
      return;
    }
    const out = rows.map((row, idx) => {
      const record = { respondent: idx + 1 };
      unassigned.forEach((c) => { record[c] = row[c]; });
      scales.forEach((s) => {
        if (!s.columns.length) return;
        let total = 0, n = 0, missing = 0;
        s.columns.forEach((c) => {
          const raw = row[c];
          if (raw === null || raw === undefined || String(raw).trim() === "") { missing += 1; return; }
          const key = String(raw).trim();
          const num = s.valueMap[key];
          if (num === undefined || num === "" || Number.isNaN(Number(num))) { missing += 1; return; }
          const val = s.reverseCols.includes(c) ? (s.min + s.max) - Number(num) : Number(num);
          total += val; n += 1;
        });
        if (n === 0) { record[s.name] = null; record[`${s.name}_flag`] = "no data"; return; }
        record[s.name] = Math.round((s.method === "mean" ? total / n : total) * 1000) / 1000;
        if (missing > 0) record[`${s.name}_flag`] = `${missing} missing`;
      });
      return record;
    });
    setResults(out);
    setPage(1);
    setData((d) => ({
      ...d,
      scoredRows: out,
      scoredColumns: ["respondent", ...unassigned, ...scales.filter((s) => s.columns.length).map((s) => s.name)]
    }));
    if (notify) notify("Scoring computation complete! Data is ready for export and statistical analysis.");
  };

  const downloadCSV = () => {
    if (!results) return;
    const scoreCols = scales.filter((s) => s.columns.length).map((s) => s.name);
    const header = ["respondent", ...unassigned, ...scoreCols, ...scoreCols.map((c) => `${c}_flag`)];
    const lines = [header.join(",")];
    results.forEach((r) => lines.push(header.map((h) => (r[h] === undefined || r[h] === null ? "" : `${r[h]}`.replace(/,/g, ";"))).join(",")));
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName ? fileName.replace(/\.[^/.]+$/, "") : "dataset"}_scored.csv`;
    a.click();
    URL.revokeObjectURL(url);
    if (notify) notify("CSV file downloaded successfully.");
  };

  const saveTemplate = async () => {
    const name = prompt("Enter a name for this scale configuration template:");
    if (!name) return;
    try {
      const payload = JSON.stringify(scales);
      if (window.storage?.set) {
        await window.storage.set(`scoring-template:${name}`, payload, false);
      } else {
        localStorage.setItem(`scoring-template:${name}`, payload);
      }
      loadTemplates();
      if (notify) notify(`Template "${name}" saved!`);
    } catch {
      setError("Could not save the template.");
    }
  };

  const loadTemplate = async (key) => {
    try {
      let val = null;
      if (window.storage?.get) {
        const res = await window.storage.get(key, false);
        val = res?.value;
      } else {
        val = localStorage.getItem(key);
      }
      if (val) {
        setScales(JSON.parse(val));
        if (notify) notify(`Template "${key.replace("scoring-template:", "")}" loaded.`);
      }
    } catch {
      setError("Could not load that template.");
    }
  };

  const sendSummaryToReport = () => {
    if (!results) return;
    const lines = scales.filter((s) => s.columns.length).map((s) => {
      const vals = results.map((r) => r[s.name]).filter((v) => v !== null && v !== undefined);
      return `• ${s.name}: Mean = ${fmt(mean(vals), 2)}, SD = ${fmt(sd(vals), 2)}, N = ${vals.length} (${s.method.toUpperCase()} method, ${s.columns.length} items, ${s.reverseCols.length} reverse-scored)`;
    });
    addToReport({
      title: `Scoring Summary — ${fileName || "Dataset"}`,
      content: `Scale Descriptive Statistics:\n${lines.join("\n")}\n\nTotal respondents: ${rows.length} | Scored subscales: ${scales.filter(s => s.columns.length).length}`
    });
    if (notify) notify("Scoring summary added to your research report!");
  };

  // Pagination for Scored Table
  const totalPages = results ? Math.ceil(results.length / pageSize) : 0;
  const paginatedRows = results ? results.slice((page - 1) * pageSize, page * pageSize) : [];

  return (
    <div className="animate-fade-in">
      {/* Workflow Progress Breadcrumb */}
      <div className="stepper-container">
        <div className={`stepper-item ${columns.length > 0 ? "active" : ""}`}>
          <span className="stepper-badge">{columns.length > 0 ? <Check size={13} /> : "1"}</span>
          <span>1. Upload Data</span>
        </div>
        <div className="stepper-line" />
        <div className={`stepper-item ${columns.length > 0 && scales.some(s => s.columns.length > 0) ? "active" : ""}`}>
          <span className="stepper-badge">{scales.some(s => s.columns.length > 0) ? <Check size={13} /> : "2"}</span>
          <span>2. Assign Scales</span>
        </div>
        <div className="stepper-line" />
        <div className={`stepper-item ${scales.some(s => Object.keys(s.valueMap).length > 0) ? "active" : ""}`}>
          <span className="stepper-badge">{scales.some(s => Object.keys(s.valueMap).length > 0) ? <Check size={13} /> : "3"}</span>
          <span>3. Value Keys & Reversal</span>
        </div>
        <div className="stepper-line" />
        <div className={`stepper-item ${results ? "active" : ""}`}>
          <span className="stepper-badge">{results ? <Check size={13} /> : "4"}</span>
          <span>4. Compute & Export</span>
        </div>
      </div>

      {/* File Upload Card */}
      <div className="card-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "#0F172A" }}>Data Import</h2>
            <p style={{ fontSize: 13, color: "#64748B", margin: "4px 0 0" }}>Upload raw survey responses in Excel (.xlsx, .xls) or CSV format.</p>
          </div>
          <button onClick={handleLoadSample} className="btn-teal-subtle">
            <Database size={15} /> Load Sample Survey Data
          </button>
        </div>

        <div
          className={`dropzone-container ${isDragging ? "is-dragging" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleFileInput} style={{ display: "none" }} />
          <div className="dropzone-icon">
            <Upload size={24} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>
            Click to browse or drag & drop your survey file here
          </div>
          <div style={{ fontSize: 13, color: "#64748B" }}>
            Supported formats: <strong>.xlsx</strong>, <strong>.xls</strong>, <strong>.csv</strong> (First row must be column headers)
          </div>

          {fileName && (
            <div style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 20, background: "#FFFFFF", border: `1px solid ${LINE}`, boxShadow: shadowSm, fontSize: 13, color: "#0F172A", fontWeight: 600 }}>
              <FileSpreadsheet size={16} color={TEAL} />
              <span>{fileName}</span>
              <span style={{ color: "#94A3B8" }}>•</span>
              <span style={{ color: "#475569" }}>{rows.length} respondents</span>
              <span style={{ color: "#94A3B8" }}>•</span>
              <span style={{ color: "#475569" }}>{columns.length} columns detected</span>
            </div>
          )}
        </div>

        {error && (
          <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 10, background: RUST_BG, border: `1px solid ${RUST}`, display: "flex", gap: 10, alignItems: "center", color: RUST, fontSize: 13.5, fontWeight: 600 }}>
            <AlertTriangle size={17} /> {error}
          </div>
        )}
      </div>

      {columns.length > 0 && (
        <>
          {/* Column Overview Card */}
          <div className="card-box">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: "#0F172A" }}>Detected Columns & Assignment Status</h3>
                <div style={{ fontSize: 12.5, color: "#64748B", marginTop: 2 }}>
                  Green chips belong to scales. Unassigned gray chips are retained as demographic or background columns.
                </div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", background: "#F1F5F9", padding: "4px 10px", borderRadius: 8 }}>
                {columns.length - unassigned.length} of {columns.length} assigned to scales
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              {columns.map((c) => {
                const owner = scales.find((s) => s.columns.includes(c));
                return (
                  <span
                    key={c}
                    style={{
                      fontSize: 12,
                      padding: "5px 12px",
                      borderRadius: 8,
                      border: `1px solid ${owner ? "#99F6E4" : LINE}`,
                      color: owner ? TEAL_DARK : "#475569",
                      background: owner ? "#F0FDFA" : "#F8FAFC",
                      fontWeight: owner ? 700 : 500,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6
                    }}
                  >
                    {owner && <Check size={12} color={TEAL} />}
                    {c}
                    <span style={{ fontSize: 11, color: owner ? TEAL : "#94A3B8", fontWeight: 400 }}>
                      {owner ? `(${owner.name})` : "(demographic)"}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Scale Setup Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "#0F172A" }}>Configured Scales ({scales.length})</h2>
              <p style={{ fontSize: 13, color: "#64748B", margin: "2px 0 0" }}>Define how subscale composite scores should be aggregated.</p>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button onClick={saveTemplate} className="btn-ghost" title="Save this scale setup for future datasets">
                <Save size={14} /> Save Template
              </button>
              {templates.length > 0 && (
                <select
                  onChange={(e) => e.target.value && loadTemplate(e.target.value)}
                  defaultValue=""
                  style={{ ...inputStyle, padding: "7px 10px", fontSize: 13, cursor: "pointer", background: "#FFFFFF" }}
                >
                  <option value="">Load Saved Template…</option>
                  {templates.map((k) => (
                    <option key={k} value={k}>
                      {k.replace("scoring-template:", "")}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Scales List */}
          {scales.map((s, sIdx) => {
            const hasUnassignedItems = columns.some((c) => !assignedElsewhere(c, s.id) && !s.columns.includes(c));
            const hasMappedValues = Object.keys(s.valueMap).length > 0;
            const allValuesNumbered = hasMappedValues && Object.values(s.valueMap).every(v => v !== "" && v !== undefined && !Number.isNaN(v));

            return (
              <div key={s.id} className="card-box" style={{ padding: 22, border: "1px solid #E2E8F0" }}>
                {/* Scale Top Configuration Bar */}
                <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", paddingBottom: 16, borderBottom: "1px solid #F1F5F9", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: TEAL_BG, color: TEAL_DARK, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800 }}>
                      {sIdx + 1}
                    </div>
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 }}>Scale Name</span>
                      <div>
                        <input
                          value={s.name}
                          onChange={(e) => updateScale(s.id, { name: e.target.value })}
                          style={{ ...inputStyle, fontWeight: 700, fontSize: 14, fontFamily: mono, width: 180, marginTop: 3 }}
                          placeholder="e.g. Anxiety_Total"
                        />
                      </div>
                    </div>

                    <div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 }}>Calculation Method</span>
                      <div style={{ marginTop: 3 }}>
                        <select
                          value={s.method}
                          onChange={(e) => updateScale(s.id, { method: e.target.value })}
                          style={{ ...inputStyle, width: 110, fontWeight: 600 }}
                        >
                          <option value="sum">Sum Total</option>
                          <option value="mean">Mean Average</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 }}>Score Range (Min – Max)</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                        <input
                          type="number"
                          value={s.min}
                          onChange={(e) => updateScale(s.id, { min: Number(e.target.value) })}
                          style={{ ...inputStyle, width: 55, textAlign: "center" }}
                        />
                        <span style={{ color: "#94A3B8" }}>to</span>
                        <input
                          type="number"
                          value={s.max}
                          onChange={(e) => updateScale(s.id, { max: Number(e.target.value) })}
                          style={{ ...inputStyle, width: 55, textAlign: "center" }}
                        />
                      </div>
                    </div>
                  </div>

                  {scales.length > 1 && (
                    <button
                      onClick={() => removeScale(s.id)}
                      className="btn-ghost"
                      style={{ color: RUST, borderColor: "#FECDD3", background: RUST_BG, padding: "7px 12px" }}
                      title="Delete this scale"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  )}
                </div>

                {/* Section 1: Item Assignment */}
                <div style={{ marginBottom: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 6 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>
                      Select Survey Items ({s.columns.length} items assigned)
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      {hasUnassignedItems && (
                        <button onClick={() => selectAllUnassigned(s.id)} className="btn-ghost" style={{ fontSize: 11.5, padding: "4px 10px" }}>
                          Select All Available
                        </button>
                      )}
                      {s.columns.length > 0 && (
                        <button onClick={() => clearScaleColumns(s.id)} className="btn-ghost" style={{ fontSize: 11.5, padding: "4px 10px", color: "#64748B" }}>
                          Clear Items
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {columns.map((c) => {
                      const disabled = assignedElsewhere(c, s.id);
                      const checked = s.columns.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          disabled={disabled}
                          onClick={() => toggleColumn(s.id, c)}
                          className={`item-chip ${checked ? "selected" : ""} ${disabled ? "disabled" : ""}`}
                        >
                          {checked && <Check size={13} style={{ marginRight: 4 }} />}
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section 2: Reverse Scoring & Value Keys (Visible if items assigned) */}
                {s.columns.length > 0 && (
                  <div style={{ background: "#F8FAFC", borderRadius: 12, padding: 18, border: "1px solid #E2E8F0" }}>
                    {/* Reverse Scoring Items */}
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>Reverse-Scored Items</span>
                        <span style={{ fontSize: 11.5, color: "#64748B" }}>
                          (Formula: <code>(Min + Max) - Value</code>, e.g. <code>(1+5) - X</code>)
                        </span>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {s.columns.map((c) => {
                          const isReversed = s.reverseCols.includes(c);
                          return (
                            <label
                              key={c}
                              style={{
                                fontSize: 12,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "5px 12px",
                                borderRadius: 8,
                                border: `1px solid ${isReversed ? GOLD_BORDER : LINE}`,
                                background: isReversed ? GOLD_BG : "#FFFFFF",
                                color: isReversed ? "#B45309" : "#475569",
                                fontWeight: isReversed ? 700 : 500,
                                cursor: "pointer"
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isReversed}
                                onChange={() => toggleReverse(s.id, c)}
                                style={{ accentColor: GOLD }}
                              />
                              {c} {isReversed && <span style={{ fontSize: 10, fontWeight: 800 }}>[REVERSED]</span>}
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Value Mapping Key */}
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 6 }}>
                        <div>
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>Word / Response to Numeric Key</span>
                          <span style={{ fontSize: 11.5, color: allValuesNumbered ? EMERALD : "#64748B", marginLeft: 8, fontWeight: 600 }}>
                            {allValuesNumbered ? "✓ All response values mapped to numbers" : "Ensure all words have a numeric score"}
                          </span>
                        </div>
                        <button onClick={() => detectValues(s.id)} className="btn-ghost" style={{ fontSize: 12, padding: "4px 10px" }}>
                          <RefreshCw size={12} /> Rescan Values
                        </button>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
                        {Object.keys(s.valueMap).length === 0 && (
                          <div style={{ fontSize: 12, color: "#64748B", gridColumn: "1 / -1", padding: "8px 0" }}>
                            No unique values detected yet. Click "Rescan Values" to scan rows.
                          </div>
                        )}
                        {Object.entries(s.valueMap).map(([word, num]) => (
                          <div
                            key={word}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              background: "#FFFFFF",
                              padding: "6px 12px",
                              borderRadius: 8,
                              border: `1px solid ${num === "" || num === undefined ? RUST : LINE}`
                            }}
                          >
                            <span style={{ fontSize: 13, fontWeight: 600, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#0F172A" }} title={word}>
                              {word}
                            </span>
                            <span style={{ color: "#94A3B8", fontSize: 12 }}>➔</span>
                            <input
                              type="number"
                              value={num}
                              onChange={(e) => setValueMapEntry(s.id, word, e.target.value)}
                              style={{ ...inputStyle, width: 56, padding: "4px 6px", textAlign: "center", fontWeight: 700, borderColor: num === "" ? RUST : LINE }}
                              placeholder="?"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
            <button onClick={addScale} className="btn-ghost">
              <Plus size={15} /> Add Another Scale
            </button>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={compute}
                className="btn-primary"
                style={{ padding: "12px 26px", fontSize: 15 }}
              >
                <Sparkles size={16} /> Compute Scale Scores
              </button>
            </div>
          </div>

          {/* Results Table Section */}
          {results && (
            <div className="card-box" style={{ padding: 0, overflow: "hidden", boxShadow: shadowMd }}>
              {/* Results Action Bar */}
              <div style={{ padding: "16px 20px", background: "#F8FAFC", borderBottom: `1px solid ${LINE}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CheckCircle2 size={18} color={TEAL} />
                    <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "#0F172A" }}>Scored Dataset Output</h3>
                  </div>
                  <div style={{ fontSize: 12.5, color: "#64748B", marginTop: 2 }}>
                    Computed for {results.length} participants across {scales.filter(s => s.columns.length).length} scales.
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button onClick={downloadCSV} className="btn-ghost" style={{ borderColor: TEAL, color: TEAL_DARK, fontWeight: 700 }}>
                    <Download size={14} /> Download Scored CSV
                  </button>
                  <button onClick={sendSummaryToReport} className="btn-ghost" style={{ color: "#0F172A" }}>
                    <FileText size={14} /> Send Summary to Report
                  </button>
                </div>
              </div>

              {/* Data Table */}
              <div style={{ overflowX: "auto", maxHeight: 440 }}>
                <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th style={thStyle}>#</th>
                      {unassigned.map((c) => (
                        <th key={c} style={thStyle}>{c}</th>
                      ))}
                      {scales.filter((s) => s.columns.length).map((s) => (
                        <th key={s.id} style={{ ...thStyle, color: TEAL_DARK, background: "#F0FDFA" }}>
                          {s.name} ({s.method})
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.map((r) => (
                      <tr key={r.respondent} style={{ borderBottom: `1px solid ${LINE}` }}>
                        <td style={{ ...tdStyle, fontFamily: mono, color: "#64748B" }}>{r.respondent}</td>
                        {unassigned.map((c) => (
                          <td key={c} style={tdStyle}>{r[c] !== null && r[c] !== undefined ? String(r[c]) : "—"}</td>
                        ))}
                        {scales.filter((s) => s.columns.length).map((s) => (
                          <td key={s.id} style={{ ...tdStyle, background: "rgba(240, 253, 250, 0.4)", fontWeight: 700, fontFamily: mono }}>
                            {r[s.name] === null ? (
                              <span style={{ color: RUST }}>—</span>
                            ) : (
                              <span>{r[s.name]}</span>
                            )}
                            {r[`${s.name}_flag`] && (
                              <span style={{ display: "inline-block", marginLeft: 6, fontSize: 10, padding: "2px 6px", borderRadius: 4, background: GOLD_BG, color: GOLD, border: `1px solid ${GOLD_BORDER}` }}>
                                {r[`${s.name}_flag`]}
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination & Next Steps Footer */}
              <div style={{ padding: "12px 20px", background: "#F8FAFC", borderTop: `1px solid ${LINE}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div style={{ fontSize: 12.5, color: "#64748B" }}>
                  Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, results.length)} of {results.length} rows
                </div>

                {totalPages > 1 && (
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="btn-ghost"
                      style={{ padding: "4px 10px", fontSize: 12, opacity: page === 1 ? 0.5 : 1 }}
                    >
                      Prev
                    </button>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#475569" }}>
                      {page} / {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="btn-ghost"
                      style={{ padding: "4px 10px", fontSize: 12, opacity: page === totalPages ? 0.5 : 1 }}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}