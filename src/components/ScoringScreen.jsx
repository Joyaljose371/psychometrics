// src/components/ScoringScreen.jsx
import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Upload, Plus, Trash2, Download, Save, AlertTriangle, CheckCircle2, FileSpreadsheet, FileText } from "lucide-react";
import { card, btnPrimary, btnGhost, inputStyle, thStyle, tdStyle, TEAL, TEAL_DARK, GOLD, RUST, LINE, PAPER, mono } from "../styles/theme";
import { readWorkbook, mean, sd, fmt } from "../utils/stats";

function newScale(n) {
  return { id: crypto.randomUUID(), name: `Scale ${n}`, columns: [], valueMap: {}, reverseCols: [], method: "sum", min: 1, max: 5 };
}

export default function ScoringScreen({ data, setData, addToReport }) {
  const { fileName, columns, rows, scales } = data;
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);
  const [templates, setTemplates] = useState([]);

  const loadTemplates = useCallback(async () => {
    try { const res = await window.storage?.list("scoring-template:", false); setTemplates(res?.keys || []); } catch { setTemplates([]); }
  }, []);

  useEffect(() => { loadTemplates(); }, [loadTemplates]);

  const setScales = (fn) => setData((d) => ({ ...d, scales: typeof fn === "function" ? fn(d.scales) : fn }));

  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    setError(""); setResults(null);
    readWorkbook(file,
      (cols, json, name) => setData({ fileName: name, columns: cols, rows: json, scales: [newScale(1)] }),
      (msg) => setError(msg));
  };

  const assignedElsewhere = (col, scaleId) => scales.some((s) => s.id !== scaleId && s.columns.includes(col));

  const toggleColumn = (scaleId, col) => {
    setScales((prev) => prev.map((s) => {
      if (s.id !== scaleId) return s;
      const has = s.columns.includes(col);
      const columns = has ? s.columns.filter((c) => c !== col) : [...s.columns, col];
      return { ...s, columns };
    }));
    setTimeout(() => detectValues(scaleId), 0);
  };

  const detectValues = (scaleId) => {
    setScales((prev) => prev.map((s) => {
      if (s.id !== scaleId) return s;
      const uniq = new Set();
      rows.forEach((r) => s.columns.forEach((c) => { const v = r[c]; if (v !== null && v !== undefined && String(v).trim() !== "") uniq.add(String(v).trim()); }));
      const valueMap = { ...s.valueMap };
      let anyNew = false;
      uniq.forEach((v) => { if (!(v in valueMap)) { const n = Number(v); valueMap[v] = Number.isNaN(n) ? "" : n; anyNew = true; } });
      Object.keys(valueMap).forEach((k) => { if (!uniq.has(k)) delete valueMap[k]; });
      const nums = Object.values(valueMap).filter((v) => v !== "" && !Number.isNaN(Number(v))).map(Number);
      const min = nums.length ? Math.min(...nums) : s.min, max = nums.length ? Math.max(...nums) : s.max;
      return anyNew || Object.keys(valueMap).length !== Object.keys(s.valueMap).length ? { ...s, valueMap, min, max } : { ...s, valueMap };
    }));
  };

  const updateScale = (id, patch) => setScales((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const setValueMapEntry = (scaleId, word, num) => setScales((prev) => prev.map((s) => (s.id === scaleId ? { ...s, valueMap: { ...s.valueMap, [word]: num === "" ? "" : Number(num) } } : s)));
  const toggleReverse = (scaleId, col) => setScales((prev) => prev.map((s) => (s.id === scaleId ? { ...s, reverseCols: s.reverseCols.includes(col) ? s.reverseCols.filter((c) => c !== col) : [...s.reverseCols, col] } : s)));
  const addScale = () => setScales((prev) => [...prev, newScale(prev.length + 1)]);
  const removeScale = (id) => setScales((prev) => prev.filter((s) => s.id !== id));

  const unassigned = useMemo(() => columns.filter((c) => !scales.some((s) => s.columns.includes(c))), [columns, scales]);

  const compute = () => {
    setError("");
    const bad = scales.find((s) => s.columns.length && Object.values(s.valueMap).some((v) => v === "" || v === undefined));
    if (bad) { setError(`"${bad.name}" has a word without a number assigned yet — fill in every value before computing.`); return; }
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
    setData((d) => ({ ...d, scoredRows: out, scoredColumns: ["respondent", ...unassigned, ...scales.filter((s) => s.columns.length).map((s) => s.name)] }));
  };

  const downloadCSV = () => {
    if (!results) return;
    const scoreCols = scales.filter((s) => s.columns.length).map((s) => s.name);
    const header = ["respondent", ...unassigned, ...scoreCols, ...scoreCols.map((c) => `${c}_flag`)];
    const lines = [header.join(",")];
    results.forEach((r) => lines.push(header.map((h) => (r[h] === undefined || r[h] === null ? "" : `${r[h]}`.replace(/,/g, ";"))).join(",")));
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "scored-data.csv"; a.click(); URL.revokeObjectURL(url);
  };

  const saveTemplate = async () => {
    const name = prompt("Name this scoring template:"); if (!name) return;
    try { await window.storage?.set(`scoring-template:${name}`, JSON.stringify(scales), false); loadTemplates(); } catch { setError("Could not save the template."); }
  };
  const loadTemplate = async (key) => {
    try { const res = await window.storage?.get(key, false); if (res) setScales(JSON.parse(res.value)); } catch { setError("Could not load that template."); }
  };

  const sendSummaryToReport = () => {
    if (!results) return;
    const lines = scales.filter((s) => s.columns.length).map((s) => {
      const vals = results.map((r) => r[s.name]).filter((v) => v !== null && v !== undefined);
      return `${s.name}: M = ${fmt(mean(vals), 2)}, SD = ${fmt(sd(vals), 2)}, n = ${vals.length} (${s.method}, ${s.columns.length} items, ${s.reverseCols.length} reverse-scored)`;
    });
    addToReport({ title: `Scoring summary — ${fileName}`, content: lines.join("\n") });
  };

  return (
    <div>
      <div style={card}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <label style={{ ...btnPrimary, background: TEAL, cursor: "pointer" }}>
            <Upload size={16} /> Upload data file
            <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} style={{ display: "none" }} />
          </label>
          {fileName && <span style={{ fontSize: 13, color: "#4B5A55", display: "inline-flex", alignItems: "center", gap: 6 }}><FileSpreadsheet size={15} /> {fileName} · {rows.length} responses · {columns.length} columns</span>}
        </div>
        {error && <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center", color: RUST, fontSize: 13 }}><AlertTriangle size={15} /> {error}</div>}
      </div>

      {columns.length > 0 && (
        <>
          <div style={card}>
            <div style={{ fontFamily: mono, fontSize: 13, fontWeight: 600, marginBottom: 8, color: "#1E2A32" }}>Columns detected</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {columns.map((c) => {
                const owner = scales.find((s) => s.columns.includes(c));
                return (
                  <span key={c} style={{ fontSize: 12, padding: "4px 9px", borderRadius: 20, border: `1px solid ${owner ? TEAL : LINE}`, color: owner ? TEAL_DARK : "#4B5A55", background: owner ? "#E8F2F1" : "#F7F8F7" }}>
                    {c}{owner ? ` · ${owner.name}` : " · demographic"}
                  </span>
                );
              })}
            </div>
            <div style={{ fontSize: 12, color: "#4B5A55", marginTop: 8 }}>Columns not assigned to a scale (names, age, gender, etc.) are kept as-is in the exported file — they're never scored.</div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontFamily: mono, fontSize: 15, fontWeight: 600, color: "#1E2A32" }}>Scales</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={saveTemplate} style={btnGhost}><Save size={14} /> Save template</button>
              {templates.length > 0 && (
                <select onChange={(e) => e.target.value && loadTemplate(e.target.value)} defaultValue="" style={{ ...btnGhost, appearance: "none" }}>
                  <option value="">Load template…</option>
                  {templates.map((k) => <option key={k} value={k}>{k.replace("scoring-template:", "")}</option>)}
                </select>
              )}
            </div>
          </div>

          {scales.map((s) => (
            <div key={s.id} style={card}>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
                <input value={s.name} onChange={(e) => updateScale(s.id, { name: e.target.value })} style={{ ...inputStyle, fontWeight: 600, fontFamily: mono, width: 160 }} />
                <label style={{ fontSize: 13, color: "#4B5A55" }}>Method
                  <select value={s.method} onChange={(e) => updateScale(s.id, { method: e.target.value })} style={{ ...inputStyle, marginLeft: 6, width: 90 }}>
                    <option value="sum">Sum</option><option value="mean">Mean</option>
                  </select>
                </label>
                <label style={{ fontSize: 13, color: "#4B5A55" }}>Score range
                  <input type="number" value={s.min} onChange={(e) => updateScale(s.id, { min: Number(e.target.value) })} style={{ ...inputStyle, marginLeft: 6, width: 50 }} /> –
                  <input type="number" value={s.max} onChange={(e) => updateScale(s.id, { max: Number(e.target.value) })} style={{ ...inputStyle, width: 50 }} />
                </label>
                <button onClick={() => removeScale(s.id)} style={{ ...btnGhost, marginLeft: "auto", color: RUST }}><Trash2 size={14} /></button>
              </div>

              <div style={{ fontSize: 12, color: "#4B5A55", marginBottom: 6 }}>Which columns belong to this scale?</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                {columns.map((c) => {
                  const disabled = assignedElsewhere(c, s.id);
                  const checked = s.columns.includes(c);
                  return (
                    <label key={c} style={{ fontSize: 12, padding: "4px 9px", borderRadius: 6, border: `1px solid ${checked ? TEAL : LINE}`, opacity: disabled ? 0.4 : 1, cursor: disabled ? "not-allowed" : "pointer", background: checked ? "#E8F2F1" : "#fff", color: "#1E2A32" }}>
                      <input type="checkbox" checked={checked} disabled={disabled} onChange={() => toggleColumn(s.id, c)} style={{ marginRight: 5 }} />{c}
                    </label>
                  );
                })}
              </div>

              {s.columns.length > 0 && (
                <>
                  <div style={{ fontSize: 12, color: "#4B5A55", marginBottom: 6 }}>Reverse-scored items (within this scale)</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                    {s.columns.map((c) => (
                      <label key={c} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 5, color: s.reverseCols.includes(c) ? GOLD : "#4B5A55" }}>
                        <input type="checkbox" checked={s.reverseCols.includes(c)} onChange={() => toggleReverse(s.id, c)} />{c}
                      </label>
                    ))}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                    <div style={{ fontSize: 12, color: "#4B5A55" }}>Word → number key (edit any that aren't auto-detected)</div>
                    <button onClick={() => detectValues(s.id)} style={btnGhost}>Rescan values</button>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 8 }}>
                    {Object.keys(s.valueMap).length === 0 && <div style={{ fontSize: 12, color: "#4B5A55" }}>Select columns above, then click "Rescan values".</div>}
                    {Object.entries(s.valueMap).map(([word, num]) => (
                      <div key={word} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 13, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#1E2A32" }} title={word}>{word}</span>
                        <span style={{ color: "#4B5A55" }}>→</span>
                        <input type="number" value={num} onChange={(e) => setValueMapEntry(s.id, word, e.target.value)}
                          style={{ ...inputStyle, width: 56, borderColor: num === "" ? RUST : LINE }} placeholder="?" />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
          <button onClick={addScale} style={{ ...btnGhost, marginBottom: 20 }}><Plus size={14} /> Add scale</button>

          <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
            <button onClick={compute} style={btnPrimary}>Compute scores</button>
            {results && <button onClick={downloadCSV} style={{ ...btnGhost, borderColor: TEAL, color: TEAL_DARK }}><Download size={14} /> Download CSV</button>}
            {results && <button onClick={sendSummaryToReport} style={btnGhost}><FileText size={14} /> Send summary to report</button>}
          </div>

          {results && (
            <div style={{ ...card, padding: 4, overflow: "auto" }}>
              <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13 }}>
                <thead><tr style={{ background: PAPER }}>
                  <th style={thStyle}>#</th>
                  {unassigned.map((c) => <th key={c} style={thStyle}>{c}</th>)}
                  {scales.filter((s) => s.columns.length).map((s) => <th key={s.id} style={thStyle}>{s.name}</th>)}
                </tr></thead>
                <tbody>
                  {results.slice(0, 50).map((r) => (
                    <tr key={r.respondent} style={{ borderTop: `1px solid ${LINE}` }}>
                      <td style={tdStyle}>{r.respondent}</td>
                      {unassigned.map((c) => <td key={c} style={tdStyle}>{r[c]}</td>)}
                      {scales.filter((s) => s.columns.length).map((s) => (
                        <td key={s.id} style={tdStyle}>
                          {r[s.name] === null ? <span style={{ color: RUST }}>—</span> : r[s.name]}
                          {r[`${s.name}_flag`] && <span style={{ color: GOLD, fontSize: 11, marginLeft: 6 }}>{r[`${s.name}_flag`]}</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {results.length > 50 && <div style={{ padding: 10, fontSize: 12, color: "#4B5A55" }}>Showing first 50 of {results.length} respondents — full data is in the CSV.</div>}
              <div style={{ padding: "10px 14px", fontSize: 12, color: TEAL_DARK, display: "flex", gap: 6, alignItems: "center" }}><CheckCircle2 size={14} /> Scored — head to Statistical tools to analyze it.</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}