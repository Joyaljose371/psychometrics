# Research Helper & Psychometrics Suite — User Manual & Technical Reference

**Version**: 2.0 (Modernized UI & Logic Verified)  
**Author**: Joyal Jose  
**Platform**: Web (React, Vite, JavaScript ES6+)  
**Repository**: [github.com/Joyaljose371/psychometrics](https://github.com/Joyaljose371/psychometrics)

---

## 📑 Table of Contents
1. [Introduction & Purpose](#1-introduction--purpose)
2. [Quick Start & Workflow Overview](#2-quick-start--workflow-overview)
3. [Data Preparation Guidelines](#3-data-preparation-guidelines)
4. [Module 1: Psychometric Questionnaire Scoring](#4-module-1-psychometric-questionnaire-scoring)
   - 4.1 [Uploading & Inspecting Survey Data](#41-uploading--inspecting-survey-data)
   - 4.2 [Configuring Subscales](#42-configuring-subscales)
   - 4.3 [Reverse-Scoring Negative Items](#43-reverse-scoring-negative-items)
   - 4.4 [Word-to-Number Mapping Keys](#44-word-to-number-mapping-keys)
   - 4.5 [Saving & Loading Scale Templates](#45-saving--loading-scale-templates)
   - 4.6 [Computing Scores & Exporting Scored CSV](#46-computing-scores--exporting-scored-csv)
5. [Module 2: Statistical Studio & Hypothesis Testing](#5-module-2-statistical-studio--hypothesis-testing)
   - 5.1 [Data Sources (Scored Survey vs External File)](#51-data-sources-scored-survey-vs-external-file)
   - 5.2 [Test Catalog & Selection Criteria](#52-test-catalog--selection-criteria)
   - 5.3 [Parametric Tests](#53-parametric-tests)
   - 5.4 [Non-Parametric Tests](#54-non-parametric-tests)
   - 5.5 [Categorical Tests](#55-categorical-tests)
   - 5.6 [Interpreting Output & APA 7th Write-Ups](#56-interpreting-output--apa-7th-write-ups)
6. [Module 3: Research Report Builder](#6-module-3-research-report-builder)
   - 6.1 [Aggregating Findings](#61-aggregating-findings)
   - 6.2 [Exporting to Plain Text (.txt) and Markdown (.md)](#62-exporting-to-plain-text-txt-and-markdown-md)
7. [Mathematical & Computational Logic Reference](#7-mathematical--computational-logic-reference)
   - 7.1 [Scoring Formulas & Algorithms](#71-scoring-formulas--algorithms)
   - 7.2 [Descriptive Statistics](#72-descriptive-statistics)
   - 7.3 [Inferential Statistical Formulas & Distributions](#73-inferential-statistical-formulas--distributions)
   - 7.4 [Non-Parametric Ranking & Tie-Handling](#74-non-parametric-ranking--tie-handling)
   - 7.5 [Numerical Approximations (Beta, Gamma, erf)](#75-numerical-approximations-beta-gamma-erf)
8. [Troubleshooting & Best Practices](#8-troubleshooting--best-practices)

---

## 1. Introduction & Purpose

**Research Helper** is an all-in-one web-based statistical and psychometric computing environment designed for psychology researchers, behavioral scientists, academic clinicians, and students.

### Why Research Helper?
In social and psychological research, researchers frequently collect questionnaire data that requires:
1. **Recoding qualitative Likert labels** (e.g. *"Strongly Agree"* $\rightarrow$ `5`).
2. **Reverse-coding inverted items** (e.g. *"I often feel fatigued"* on an Energy scale).
3. **Computing composite scale scores** (Sums or Means) while keeping demographic background data (Age, Gender, ID) intact.
4. **Running parametric or non-parametric hypothesis tests** on the computed scores.
5. **Drafting formatted APA 7th Edition manuscripts and statistical reports**.

Research Helper consolidates this entire pipeline into a clean, client-side browser application with zero dependencies on external backend servers, ensuring **100% data privacy**.

---

## 2. Quick Start & Workflow Overview

```
┌─────────────────┐       ┌──────────────────────┐       ┌──────────────────────┐       ┌─────────────────────┐
│ 1. Raw Dataset  │ ────► │ 2. Scoring Studio    │ ────► │ 3. Statistical Tools │ ────► │ 4. Report Builder   │
│ Excel / CSV     │       │ Map, Reverse, Score  │       │ t-Tests, ANOVA, Corr │       │ Export APA Write-ups│
└─────────────────┘       └──────────────────────┘       └──────────────────────┘       └─────────────────────┘
```

1. **Dashboard (Home)**: Launch tools directly or click **"Try with Sample Survey Data"** to load a preconfigured test dataset.
2. **Scoring**: Upload raw spreadsheet $\rightarrow$ define subscales $\rightarrow$ select reverse items $\rightarrow$ map word keys $\rightarrow$ compute $\rightarrow$ export CSV.
3. **Statistics**: Select scored data $\rightarrow$ pick parametric or non-parametric test $\rightarrow$ choose variables $\rightarrow$ view APA formatted results $\rightarrow$ copy or add to report.
4. **Report**: Review all compiled scoring and statistical summaries $\rightarrow$ export as `.txt` or `.md`.

---

## 3. Data Preparation Guidelines

Before uploading spreadsheets to Research Helper, follow these recommendations:
- **File Types**: `.xlsx`, `.xls`, or `.csv`.
- **First Row = Header Names**: Ensure row 1 contains unique column headers (e.g., `Participant_ID`, `Age`, `Gender`, `Q1`, `Q2`).
- **One Row Per Respondent**: Each row below the header must represent a single participant's responses.
- **Missing Data**: Leave blank cells empty instead of using arbitrary text codes like `N/A`, `999`, or `-`.
- **Mixed Formats**: You can include numeric ratings (`1`, `2`, `3`) or string ratings (`"Never"`, `"Sometimes"`, `"Always"`). Research Helper will automatically detect text responses and provide a mapping key.

---

## 4. Module 1: Psychometric Questionnaire Scoring

### 4.1 Uploading & Inspecting Survey Data
- **Drag-and-Drop Zone**: Drag any `.xlsx`, `.xls`, or `.csv` into the dashed upload container, or click to browse files on your computer.
- **Sample Data**: Click **"Load Sample Survey Data"** to immediately test scoring with a 12-column survey dataset (Wellbeing scale with reverse items and pre/post scores).
- **Detected Columns**: Review the detected column chips at the top. Gray chips are preserved as demographic/background variables, while green chips indicate assigned items.

### 4.2 Configuring Subscales
- Click **"Add Scale"** to create multiple subscales (e.g. *Anxiety*, *Depression*, *Stress*).
- **Scale Name**: Enter a clean variable identifier (e.g. `Anxiety_Total`).
- **Calculation Method**:
  - **Sum Total**: Sums all valid responses ($\sum X_i$).
  - **Mean Average**: Averages all valid responses ($\frac{1}{k}\sum X_i$).
- **Score Range (Min – Max)**: Enter the theoretical scale limits (e.g. `1` to `5` for a 5-point Likert scale, or `0` to `3` for a 4-point inventory).

### 4.3 Reverse-Scoring Negative Items
If an item is negatively worded (e.g. higher score means *lower* wellbeing), check the item's checkbox in the **Reverse-Scored Items** box.
- The system automatically transforms the response using the exact inversion formula:
  $$\text{Score}_{\text{reversed}} = (\text{Min} + \text{Max}) - X$$
- *Example (1 to 5 scale)*:
  - Rating `5` $\rightarrow$ $(1+5) - 5 = 1$
  - Rating `4` $\rightarrow$ $(1+5) - 4 = 2$
  - Rating `2` $\rightarrow$ $(1+5) - 2 = 4$
  - Rating `1` $\rightarrow$ $(1+5) - 1 = 5$

### 4.4 Word-to-Number Mapping Keys
When survey items contain words (e.g. `"Strongly Disagree"`, `"Neutral"`, `"Strongly Agree"`):
1. Click **"Rescan Values"** to detect all distinct textual response strings across assigned items.
2. In the mapping grid, assign the corresponding numeric score for each word (e.g. `"Strongly Disagree"` $\rightarrow$ `1`, `"Neutral"` $\rightarrow$ `3`, `"Strongly Agree"` $\rightarrow$ `5`).

### 4.5 Saving & Loading Scale Templates
- Once your scales, item assignments, reverse items, and value mappings are configured, click **"Save Template"**.
- Name your template (e.g. `PHQ-9_Scoring` or `DASS-21_Config`).
- The configuration is saved to your browser's persistent storage (`localStorage` / system storage). When analyzing subsequent cohorts, choose the template from the **"Load Saved Template"** dropdown.

### 4.6 Computing Scores & Exporting Scored CSV
- Click **"Compute Scale Scores"**.
- **Results Preview Table**: View respondent-level computed composite scores alongside preserved demographic variables. Missing response counts are tagged with gold warning badges (e.g., `1 missing`).
- **Download Scored CSV**: Generates a clean, comma-separated `.csv` file containing:
  - Respondent index
  - All unassigned demographic columns
  - Computed scale scores
  - Missing data status flags
- **Send Summary to Report**: Copies scale descriptive statistics ($M$, $SD$, $N$, item count, method) straight into the Report Builder.

---

## 5. Module 2: Statistical Studio & Hypothesis Testing

### 5.1 Data Sources
- **Use Scored Survey Data**: Instantly tests variables and scale scores computed in Module 1.
- **Upload Separate Dataset**: Upload any external `.xlsx` or `.csv` spreadsheet for standalone statistical testing.

---

### 5.2 Test Catalog & Selection Criteria

| Test Name | Category | Primary Use Case | Required Variables |
| :--- | :--- | :--- | :--- |
| **Independent-Samples $t$-Test** | Parametric | Compare means between 2 independent groups | 1 Categorical (2 groups) + 1 Continuous Numeric |
| **Paired-Samples $t$-Test** | Parametric | Compare repeated measures (Pre vs Post) | 2 Continuous Numeric Variables |
| **One-Way ANOVA** | Parametric | Compare means across 3 or more groups | 1 Categorical ($\ge 3$ groups) + 1 Continuous Numeric |
| **Pearson Correlation ($r$)** | Parametric | Linear relationship between continuous variables | 2 Continuous Numeric Variables |
| **Simple Linear Regression** | Parametric | Predict continuous outcome ($Y$) from predictor ($X$) | 1 Predictor ($X$) + 1 Outcome ($Y$) |
| **Mann-Whitney $U$ Test** | Non-Parametric | Compare medians/ranks between 2 independent groups | 1 Categorical (2 groups) + 1 Numeric/Ordinal |
| **Wilcoxon Signed-Rank Test** | Non-Parametric | Compare paired/repeated ordinal ratings | 2 Numeric/Ordinal Variables |
| **Kruskal-Wallis Test ($H$)** | Non-Parametric | Compare ranks across 3 or more groups | 1 Categorical ($\ge 3$ groups) + 1 Numeric/Ordinal |
| **Spearman Rank Correlation ($r_s$)** | Non-Parametric | Monotonic relationship between skewed/ordinal items | 2 Numeric/Ordinal Variables |
| **Chi-Square Test ($\chi^2$)** | Categorical | Test independence/association between categories | 2 Categorical Variables |

---

### 5.3 Parametric Tests

#### 1. Independent-Samples $t$-Test
- Evaluates whether two independent sample means significantly differ.
- **Outputs**: $t$-statistic, degrees of freedom $df = n_1 + n_2 - 2$, exact $p$-value, Cohen's $d$ effect size, and group sample means ($M_1, M_2$).

#### 2. Paired-Samples $t$-Test
- Evaluates within-subject changes across two conditions or time points (e.g. Pre-Test vs Post-Test).
- **Outputs**: $t$-statistic, degrees of freedom $df = n - 1$, exact $p$-value, and mean difference ($\bar{d}$).

#### 3. One-Way ANOVA ($F$-Test)
- Evaluates differences among 3 or more group means simultaneously without inflating Type I error.
- **Outputs**: $F(df_B, df_W)$, exact $p$-value, and Eta-squared effect size ($\eta^2$).

#### 4. Pearson Correlation Coefficient ($r$)
- Quantifies the strength and direction of linear association between two continuous variables.
- **Outputs**: $r$, degrees of freedom $df = n - 2$, exact $p$-value, sample size $n$.

#### 5. Simple Linear Regression
- Models the relationship $Y = b_0 + b_1 X$.
- **Outputs**: Slope $b_1$, Intercept $b_0$, Coefficient of Determination $R^2$, model $F$-statistic, slope $t$-statistic, and exact $p$-value.

---

### 5.4 Non-Parametric Tests

#### 1. Mann-Whitney $U$ Test
- Non-parametric equivalent of independent $t$-test. Compares ranks between 2 independent groups.
- **Outputs**: Test statistic $U$, asymptotic $z$-score with continuity correction, and two-tailed $p$-value.

#### 2. Wilcoxon Signed-Rank Test
- Non-parametric equivalent of paired $t$-test. Compares differences between paired scores.
- **Outputs**: Sum of signed ranks $W$, asymptotic $z$-score with continuity correction, and two-tailed $p$-value.

#### 3. Kruskal-Wallis Test ($H$)
- Non-parametric equivalent of one-way ANOVA. Compares ranks across 3 or more independent groups.
- **Outputs**: Kruskal-Wallis $H$-statistic, degrees of freedom $df = k - 1$, and $p$-value (via $\chi^2$ distribution).

#### 4. Spearman Rank Correlation ($r_s$)
- Assesses monotonic relationships by computing Pearson correlation on fractional average ranks.
- **Outputs**: Rank correlation coefficient $r_s$, degrees of freedom $df = n - 2$, exact $p$-value.

---

### 5.5 Categorical Tests

#### Chi-Square Test of Independence ($\chi^2$)
- Tests whether two categorical variables (e.g. *Treatment Response* vs *Gender*) are statistically independent.
- **Outputs**: Pearson $\chi^2$-statistic, degrees of freedom $df = (r-1)(c-1)$, exact $p$-value, and Cramér's $V$ effect size.

---

### 5.6 Interpreting Output & APA 7th Write-Ups
When a test is executed, Research Helper produces:
1. **Metric Badges**:
   - **Test Statistic**: Formatted with degrees of freedom (e.g. $t(18) = 2.45$, $F(2, 12) = 12.23$, $\chi^2(1) = 6.67$).
   - **Significance Badge**: Color-coded indicator:
     - 🟢 **Emerald**: $p < .001$ (Highly Significant)
     - 🔵 **Teal**: $p < .05$ (Statistically Significant)
     - ⚪ **Gray**: $p \ge .05$ (Not Significant)
   - **Effect Size Badge**: Cohen's $d$, $\eta^2$, Cramér's $V$, or $R^2$.
2. **Standard APA 7th Edition Write-Up**:
   - Automatically generates formal manuscript phrasing (e.g., *"An independent-samples t-test showed that Wellbeing for 'Treatment' (M = 24.50) and 'Control' (M = 16.20) differed significantly, t(18) = 3.74, p = .006, d = 1.67."*).
3. **One-Click Actions**:
   - **"Copy APA Write-up"**: Copies the formatted string to your clipboard.
   - **"Add to Report"**: Sends the findings to Module 3.

---

## 6. Module 3: Research Report Builder

### 6.1 Aggregating Findings
The Report Builder acts as an active research notebook during your data exploration. Every time you click **"Add to report"** from Scoring summaries or Statistical tests, an entry is added with:
- Entry title & index badge
- Primary metrics ($t, F, p$, effect size)
- Complete APA 7th Edition narrative paragraph

### 6.2 Exporting Reports
- **Copy All**: Copies all compiled findings formatted with clean dividers into your clipboard for pasting directly into Microsoft Word or Google Docs.
- **Download .TXT**: Generates a standard plain-text documentation file (`research-report-YYYY-MM-DD.txt`).
- **Download .MD**: Generates a GitHub-flavored Markdown file (`research-report-YYYY-MM-DD.md`) with code fences and headers.

---

## 7. Mathematical & Computational Logic Reference

### 7.1 Scoring Formulas & Algorithms

#### 1. Inverted / Reverse Coding
Given response $X$ with scale bounds $[\text{Min}, \text{Max}]$:
$$\text{Reversed}(X) = (\text{Min} + \text{Max}) - X$$

#### 2. Scale Sum Aggregation
For respondent $j$ across scale items $I_1, I_2, \dots, I_k$ with valid numeric mappings:
$$\text{Sum}_j = \sum_{i=1}^k X_{ij}$$

#### 3. Scale Mean Aggregation
$$\text{Mean}_j = \frac{1}{n_{\text{valid}}} \sum_{i=1}^{n_{\text{valid}}} X_{ij}$$

#### 4. Missing Value Rules
- If all items in a scale are missing ($n_{\text{valid}} = 0$): $\text{Score} = \text{null}$, Flag = `"no data"`.
- If $m > 0$ items are missing: Scale score is calculated on available items, Flag = `"${m} missing"`.
- Scores are rounded to 3 decimal places: $\text{round}(\text{Score} \times 1000) / 1000$.

---

### 7.2 Descriptive Statistics

#### Sample Variance ($s^2$) with Bessel's Correction
$$s^2 = \frac{1}{N-1} \sum_{i=1}^N (x_i - \bar{x})^2$$

#### Sample Standard Deviation ($s$)
$$s = \sqrt{s^2}$$

---

### 7.3 Inferential Statistical Formulas & Distributions

#### 1. Independent-Samples $t$-Test
- **Pooled Sample Variance**:
  $$s_p^2 = \frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}$$
- **Standard Error**:
  $$SE = \sqrt{s_p^2 \left(\frac{1}{n_1} + \frac{1}{n_2}\right)}$$
- **$t$-Statistic**:
  $$t = \frac{\bar{x}_1 - \bar{x}_2}{SE}, \quad df = n_1 + n_2 - 2$$
- **Cohen's $d$**:
  $$d = \frac{\bar{x}_1 - \bar{x}_2}{\sqrt{s_p^2}}$$

#### 2. Paired-Samples $t$-Test
- **Difference Vector**: $d_i = x_{1i} - x_{2i}$
- **Standard Error of Differences**:
  $$SE_d = \frac{s_d}{\sqrt{n}}$$
- **$t$-Statistic**:
  $$t = \frac{\bar{d}}{SE_d}, \quad df = n - 1$$

#### 3. One-Way ANOVA ($F$-Test)
- **Between-Group Sum of Squares**:
  $$SS_B = \sum_{j=1}^k n_j (\bar{x}_j - \bar{x}_{\text{grand}})^2, \quad df_B = k - 1$$
- **Within-Group Sum of Squares**:
  $$SS_W = \sum_{j=1}^k \sum_{i=1}^{n_j} (x_{ij} - \bar{x}_j)^2, \quad df_W = N - k$$
- **Mean Squares & $F$**:
  $$MS_B = \frac{SS_B}{df_B}, \quad MS_W = \frac{SS_W}{df_W}, \quad F = \frac{MS_B}{MS_W}$$
- **Eta-Squared Effect Size**:
  $$\eta^2 = \frac{SS_B}{SS_B + SS_W}$$

#### 4. Pearson Correlation Coefficient ($r$)
$$r = \frac{\sum_{i=1}^n (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum_{i=1}^n (x_i - \bar{x})^2 \sum_{i=1}^n (y_i - \bar{y})^2}}$$
$$t = r \sqrt{\frac{n - 2}{1 - r^2}}, \quad df = n - 2$$

#### 5. Chi-Square Test of Independence ($\chi^2$)
- **Expected Frequencies**: $E_{ij} = \frac{R_i \times C_j}{N}$
- **Chi-Square**:
  $$\chi^2 = \sum_{i=1}^r \sum_{j=1}^c \frac{(O_{ij} - E_{ij})^2}{E_{ij}}, \quad df = (r-1)(c-1)$$
- **Cramér's $V$**:
  $$V = \sqrt{\frac{\chi^2}{N \min(r-1, c-1)}}$$

#### 6. Simple Linear Regression
- **Sums of Squares**:
  $$S_{xx} = \sum (x_i - \bar{x})^2, \quad S_{xy} = \sum (x_i - \bar{x})(y_i - \bar{y}), \quad S_{yy} = \sum (y_i - \bar{y})^2$$
- **Slope & Intercept**:
  $$b_1 = \frac{S_{xy}}{S_{xx}}, \quad b_0 = \bar{y} - b_1 \bar{x}$$
- **Model Variance**:
  $$SSE = \sum (y_i - (b_0 + b_1 x_i))^2, \quad SSR = S_{yy} - SSE, \quad R^2 = \frac{SSR}{S_{yy}}$$
  $$MSE = \frac{SSE}{n - 2}, \quad F = \frac{SSR}{MSE}$$
  $$SE(b_1) = \sqrt{\frac{MSE}{S_{xx}}}, \quad t = \frac{b_1}{SE(b_1)}, \quad df = n - 2$$

---

### 7.4 Non-Parametric Ranking & Tie-Handling

#### Fractional Mid-Rank Algorithm
When sorting observation vector $V$:
1. Sort index array by values: $\text{idx}_1, \text{idx}_2, \dots, \text{idx}_N$.
2. For any tied subset $V[i \dots j]$ with identical values:
   $$\text{Rank}_{\text{tie}} = \frac{i + j}{2} + 1$$

#### Mann-Whitney $U$ Test
- **Rank Sum**: $R_1 = \sum \text{Rank}(G_1)$
- **$U$-Statistics**:
  $$U_1 = R_1 - \frac{n_1(n_1 + 1)}{2}, \quad U_2 = n_1 n_2 - U_1, \quad U = \min(U_1, U_2)$$
- **Asymptotic Normal Approximation**:
  $$\mu_U = \frac{n_1 n_2}{2}, \quad \sigma_U = \sqrt{\frac{n_1 n_2 (n_1 + n_2 + 1)}{12}}$$
  $$z = \frac{|U - \mu_U| - 0.5}{\sigma_U}$$

#### Wilcoxon Signed-Rank Test
- **Absolute Rank Sums**: $W^+ = \sum_{d_i > 0} \text{Rank}(|d_i|)$, $W^- = \sum_{d_i < 0} \text{Rank}(|d_i|)$
- **$W$-Statistic**: $W = \min(W^+, W^-)$
- **Asymptotic Normal Approximation**:
  $$\mu_W = \frac{n(n + 1)}{4}, \quad \sigma_W = \sqrt{\frac{n(n + 1)(2n + 1)}{24}}$$
  $$z = \frac{|W - \mu_W| - 0.5}{\sigma_W}$$

#### Kruskal-Wallis Test ($H$)
$$H = \left(\frac{12}{N(N + 1)} \sum_{j=1}^k \frac{R_j^2}{n_j}\right) - 3(N + 1), \quad df = k - 1$$

---

### 7.5 Numerical Approximations (Beta, Gamma, erf)

The application implements high-precision, standard numerical analysis routines to calculate exact $p$-values client-side:

1. **Log-Gamma Function $\ln\Gamma(x)$**: Lanczos approximation with 6 coefficients ($|error| < 2 \times 10^{-10}$).
2. **Regularized Incomplete Beta Function $I_x(a, b)$**: Evaluated via Lentz's continued fraction method for Student's $t$ and Snedecor's $F$ distributions:
   $$p_t = I_{\frac{df}{df + t^2}}\left(\frac{df}{2}, \frac{1}{2}\right)$$
   $$p_F = I_{\frac{df_2}{df_2 + df_1 F}}\left(\frac{df_2}{2}, \frac{df_1}{2}\right)$$
3. **Regularized Incomplete Gamma Function $P(a, x)$**: Evaluated using series expansion ($x < a + 1$) and continued fractions ($x \ge a + 1$) for $\chi^2$ distributions:
   $$p_{\chi^2} = 1 - P\left(\frac{df}{2}, \frac{\chi^2}{2}\right)$$
4. **Error Function $\text{erf}(x)$ & Normal CDF**: Rational Chebyshev approximation with maximum error $< 1.5 \times 10^{-7}$.

---

## 8. Troubleshooting & Best Practices

| Issue / Symptom | Possible Cause | Recommended Solution |
| :--- | :--- | :--- |
| **"No rows found in the first sheet"** | Blank first tab or header row missing | Verify that data starts on Row 1 of Sheet 1 with column names. |
| **"Scale has a word without a number"** | Qualitative response string not mapped | Click **"Rescan values"** on the scale card and enter a numeric value for all response words. |
| **"Grouping column needs exactly 2 categories"** | Column selected for independent $t$-test has 1 or $3+$ levels | For 3+ levels (e.g. Control, Dose 1, Dose 2), use **One-Way ANOVA** or **Kruskal-Wallis**. |
| **"One-way ANOVA needs 3 or more groups"** | Column selected has only 2 groups | Use **Independent-Samples $t$-Test** for 2 groups. |
| **"Not enough valid paired numeric rows"** | Column selected contains text or missing values | Ensure both columns contain numeric responses across matching participant rows. |
| **Templates not showing on another browser** | Local storage is scoped per browser | Templates are saved locally on your device for privacy. Re-create and save the template in the active browser. |

---

*© 2026 Developed by Joyal Jose — Research Helper Psychometrics & Statistical Suite.*
