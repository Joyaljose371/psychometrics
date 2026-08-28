# Research Helper — Psychometric Scoring & Statistical Toolkit

A modern, fast, user-friendly, and privacy-first web application designed for psychology researchers, behavioral scientists, academic clinicians, and students to prepare questionnaire scales, execute statistical analyses, and generate APA 7th Edition write-ups.

---

## 🌟 Key Features

1. **Psychometric Scoring Studio**:
   - Upload `.xlsx`, `.xls`, or `.csv` survey responses.
   - Configure subscales with **Sum Total** or **Mean Average** methods.
   - Reverse-scoring engine with automatic $(Min + Max) - X$ inversion.
   - Response word-to-number mapping keys with auto-scanning.
   - Save and load scale configuration templates.
   - Download scored datasets as CSV while preserving demographic columns intact.

2. **Statistical Studio**:
   - Analyze scored questionnaire outputs or import external spreadsheets.
   - **Parametric Tests**: Independent-Samples $t$-Test, Paired-Samples $t$-Test, One-Way ANOVA, Pearson Correlation ($r$), Simple Linear Regression.
   - **Non-Parametric Tests**: Mann-Whitney $U$ Test, Wilcoxon Signed-Rank Test, Kruskal-Wallis Test ($H$), Spearman Rank Correlation ($r_s$).
   - **Categorical Tests**: Chi-Square Test of Independence ($\chi^2$).
   - Instant calculation of test statistics, exact $p$-values, and effect sizes (Cohen's $d$, $\eta^2$, Cramér's $V$, $R^2$).
   - 1-click **APA 7th Edition write-up** generator with clipboard copying.

3. **Research Report Builder**:
   - Collect and organize findings across multiple subscales and hypothesis tests into a clean manuscript notebook.
   - Export reports to **Plain Text (.txt)** or **Markdown (.md)**.

4. **Modern, Responsive Design**:
   - Built with **Plus Jakarta Sans** and **JetBrains Mono**.
   - Fluid mobile and desktop responsiveness.
   - 100% Client-Side Processing (data never leaves your browser).

---

## 📖 Comprehensive User Manual & Technical Reference
For detailed instructions, mathematical derivations, scoring algorithms, and statistical formulation proofs, please read:
👉 **[USER_MANUAL.md](./USER_MANUAL.md)**

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- `npm`

### Installation & Local Development
```bash
# Clone the repository
git clone https://github.com/Joyaljose371/psychometrics.git

# Navigate into the project folder
cd psychometrics

# Install dependencies
npm install

# Start the local development server
npm run dev
```

The application will be available at `http://localhost:5173/`.

### Production Build
```bash
npm run build
```

---

## 🔒 Privacy & Security
All computations, file parsing, and statistical analyses run entirely inside the client's browser using JavaScript. No survey data or participant responses are ever transmitted to any remote server or third-party service.

---

## 👨‍💻 Developer & Author
**Joyal Jose**  
Connect on LinkedIn: [linkedin.com/in/joyal-josepsy](https://www.linkedin.com/in/joyal-josepsy)
