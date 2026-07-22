// src/utils/stats.js
import * as XLSX from "xlsx";

export function gammln(x) {
  const cof = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) { y += 1; ser += cof[j] / y; }
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}

export function betacf(a, b, x) {
  const MAXIT = 100, EPS = 3e-7, FPMIN = 1e-30;
  let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d; let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

export function betai(a, b, x) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(gammln(a + b) - gammln(a) - gammln(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
}

export function tPValue(t, df) { return betai(df / 2, 0.5, df / (df + t * t)); }
export function fPValue(f, df1, df2) { return betai(df2 / 2, df1 / 2, df2 / (df2 + df1 * f)); }

export function gser(a, x) {
  const ITMAX = 100, EPS = 3e-7;
  if (x <= 0) return 0;
  let ap = a, sum = 1 / a, del = sum;
  for (let n = 1; n <= ITMAX; n++) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * EPS) break; }
  return sum * Math.exp(-x + a * Math.log(x) - gammln(a));
}

export function gcf(a, x) {
  const ITMAX = 100, EPS = 3e-7, FPMIN = 1e-30;
  let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
  for (let i = 1; i <= ITMAX; i++) {
    const an = -i * (i - a);
    b += 2; d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return Math.exp(-x + a * Math.log(x) - gammln(a)) * h;
}

export function gammp(a, x) { return x < a + 1 ? gser(a, x) : 1 - gcf(a, x); }
export function chiPValue(chi2, df) { return 1 - gammp(df / 2, chi2 / 2); }

export const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
export const sampVar = (a) => { const m = mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1); };
export const sd = (a) => Math.sqrt(sampVar(a));

export function tTestIndependent(a, b) {
  const n1 = a.length, n2 = b.length, m1 = mean(a), m2 = mean(b);
  const pooled = ((n1 - 1) * sampVar(a) + (n2 - 1) * sampVar(b)) / (n1 + n2 - 2);
  const se = Math.sqrt(pooled * (1 / n1 + 1 / n2));
  const t = (m1 - m2) / se, df = n1 + n2 - 2;
  const d = (m1 - m2) / Math.sqrt(pooled);
  return { t, df, p: tPValue(t, df), d, m1, m2, n1, n2 };
}

export function tTestPaired(a, b) {
  const diffs = a.map((v, i) => v - b[i]);
  const n = diffs.length, m = mean(diffs), s = sd(diffs);
  const t = m / (s / Math.sqrt(n)), df = n - 1;
  return { t, df, p: tPValue(t, df), meanDiff: m, n };
}

export function oneWayAnova(groups) {
  const all = groups.flat(), N = all.length, k = groups.length, grand = mean(all);
  let ssb = 0, ssw = 0;
  groups.forEach((g) => { const m = mean(g); ssb += g.length * (m - grand) ** 2; g.forEach((v) => { ssw += (v - m) ** 2; }); });
  const dfB = k - 1, dfW = N - k, msb = ssb / dfB, msw = ssw / dfW, f = msb / msw;
  return { f, dfB, dfW, p: fPValue(f, dfB, dfW), eta2: ssb / (ssb + ssw) };
}

export function pearson(x, y) {
  const n = x.length, mx = mean(x), my = mean(y);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) { num += (x[i] - mx) * (y[i] - my); dx += (x[i] - mx) ** 2; dy += (y[i] - my) ** 2; }
  const r = num / Math.sqrt(dx * dy), df = n - 2;
  const t = r * Math.sqrt(df / (1 - r * r));
  return { r, df, p: tPValue(t, df), n };
}

export function chiSquareTest(rows, colA, colB) {
  const catsA = [...new Set(rows.map((r) => String(r[colA])))];
  const catsB = [...new Set(rows.map((r) => String(r[colB])))];
  const table = catsA.map(() => catsB.map(() => 0));
  rows.forEach((r) => { const i = catsA.indexOf(String(r[colA])), j = catsB.indexOf(String(r[colB])); table[i][j] += 1; });
  const N = rows.length;
  const rowTot = table.map((row) => row.reduce((s, v) => s + v, 0));
  const colTot = catsB.map((_, j) => table.reduce((s, row) => s + row[j], 0));
  let chi2 = 0;
  table.forEach((row, i) => row.forEach((obs, j) => { const exp = (rowTot[i] * colTot[j]) / N; chi2 += (obs - exp) ** 2 / exp; }));
  const df = (catsA.length - 1) * (catsB.length - 1);
  const v = Math.sqrt(chi2 / (N * Math.min(catsA.length - 1, catsB.length - 1)));
  return { chi2, df, p: chiPValue(chi2, df), v, catsA, catsB, table };
}

export function erf(x) {
  const sign = x < 0 ? -1 : 1; x = Math.abs(x);
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
  const t = 1 / (1 + p * x);
  const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return sign * y;
}

export const normalCDF = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
export const zPValue = (z) => 2 * (1 - normalCDF(Math.abs(z)));

export function rankArray(values) {
  const idx = values.map((_, i) => i).sort((a, b) => values[a] - values[b]);
  const ranks = new Array(values.length);
  let i = 0;
  while (i < idx.length) {
    let j = i;
    while (j + 1 < idx.length && values[idx[j + 1]] === values[idx[i]]) j += 1;
    const avgRank = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) ranks[idx[k]] = avgRank;
    i = j + 1;
  }
  return ranks;
}

export function spearman(x, y) {
  const rx = rankArray(x), ry = rankArray(y);
  const res = pearson(rx, ry);
  return { r: res.r, df: res.df, p: res.p, n: res.n };
}

export function mannWhitneyU(a, b) {
  const n1 = a.length, n2 = b.length;
  const ranks = rankArray([...a, ...b]);
  const R1 = ranks.slice(0, n1).reduce((s, r) => s + r, 0);
  const U1 = R1 - (n1 * (n1 + 1)) / 2, U2 = n1 * n2 - U1;
  const U = Math.min(U1, U2);
  const meanU = (n1 * n2) / 2, sigmaU = Math.sqrt((n1 * n2 * (n1 + n2 + 1)) / 12);
  const z = (Math.abs(U - meanU) - 0.5) / sigmaU;
  return { U, z, p: zPValue(z) };
}

export function wilcoxonSignedRank(a, b) {
  const diffs = a.map((v, i) => v - b[i]).filter((d) => d !== 0);
  const n = diffs.length;
  const ranks = rankArray(diffs.map(Math.abs));
  let Wpos = 0, Wneg = 0;
  diffs.forEach((d, i) => { if (d > 0) Wpos += ranks[i]; else Wneg += ranks[i]; });
  const W = Math.min(Wpos, Wneg);
  const meanW = (n * (n + 1)) / 4, sigmaW = Math.sqrt((n * (n + 1) * (2 * n + 1)) / 24);
  const z = (Math.abs(W - meanW) - 0.5) / sigmaW;
  return { W, z, p: zPValue(z) };
}

export function kruskalWallis(groups) {
  const lens = groups.map((g) => g.length);
  const all = groups.flat(), N = all.length;
  const ranks = rankArray(all);
  let offset = 0;
  const Rsums = lens.map((len) => { const chunk = ranks.slice(offset, offset + len); offset += len; return chunk.reduce((s, r) => s + r, 0); });
  const H = (12 / (N * (N + 1))) * Rsums.reduce((s, R, i) => s + (R * R) / lens[i], 0) - 3 * (N + 1);
  const df = groups.length - 1;
  return { H, df, p: chiPValue(H, df) };
}

export function linearRegression(x, y) {
  const n = x.length, mx = mean(x), my = mean(y);
  let Sxx = 0, Sxy = 0, Syy = 0;
  for (let i = 0; i < n; i++) { Sxx += (x[i] - mx) ** 2; Sxy += (x[i] - mx) * (y[i] - my); Syy += (y[i] - my) ** 2; }
  const b1 = Sxy / Sxx, b0 = my - b1 * mx;
  const sse = x.reduce((s, xi, i) => s + (y[i] - (b0 + b1 * xi)) ** 2, 0);
  const ssr = Syy - sse, dfE = n - 2, mse = sse / dfE;
  const seB1 = Math.sqrt(mse / Sxx), tB1 = b1 / seB1;
  const F = ssr / mse;
  return { b1, b0, r2: ssr / Syy, dfE, tB1, pB1: tPValue(tB1, dfE), F, pF: fPValue(F, 1, dfE) };
}

export const fmt = (n, d = 3) => (n === null || n === undefined || Number.isNaN(n) ? "—" : Number(n).toFixed(d));
export const pfmt = (p) => (p < 0.001 ? "< .001" : `= ${fmt(p, 3).replace("0.", ".")}`);

export function readWorkbook(file, onDone, onError) {
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const wb = XLSX.read(new Uint8Array(ev.target.result), { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet, { defval: null });
      if (!json.length) { onError("No rows found in the first sheet."); return; }
      onDone(Object.keys(json[0]), json, file.name);
    } catch { onError("Could not read this file — check it's a valid .xlsx or .csv export."); }
  };
  reader.readAsArrayBuffer(file);
}