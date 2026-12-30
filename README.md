# Doomscrolling & Mental Burnout Analysis (2026)

An interactive analytics dashboard and exploratory study examining how daily screen habits, platform choice, and late-night usage drive anxiety, sleep loss, and digital burnout across **7,000 users** (`25` behavioral & wellbeing features).

---

## Executive Insights (Why It Matters)

* **Sleep Erosion is Behavioral, Not Random:** Late-night scrolling (`Every night` vs. `Never`) consistently compresses average sleep duration, creating a compounding drag on mood and daily satisfaction.
* **First-Check Velocity Signals Burnout Risk:** Users who check their phones within **0–5 minutes of waking** exhibit heightened FOMO and social comparison—two leading psychological precursors to anxiety.
* **High-Volume Usage Has a Protective Buffer:** Among heavy users (`6+ hrs/day`), regular physical activity tracks with noticeably lower mood decline and stronger life satisfaction—suggesting **wellness interventions beat blunt screen-time bans**.
* **Passive Friction Fails Without Habit Change:** Self-reported screen-time limits and failed digital detox attempts highlight an engagement gap: users recognize overuse, yet current in-app guardrails struggle to convert intent into sustained behavior change.

---

## Strategic Recommendations

* **For Product & Wellbeing Teams:** Shift from passive daily timers to **contextual evening wind-down prompts** and morning-lock routines targeting the highest-risk `0–5m` wake-up and `Every night` cohorts.
* **For Employers & Campus Programs:** Prioritize **sleep hygiene and physical activity habits** alongside digital-detox challenges—especially for high-screen-time segments (`13–25` age cohorts and students/full-time workers).
* **For Platform Differentiation:** Position low-anxiety, purposeful engagement flows (messaging/learning vs. passive doomscrolling) as a long-term user retention and trust advantage.

---

## Methodology & Data Pipeline

* **Dataset:** `social_media_screentime_mental_health_2026.csv` (7,000 records, 25 variables).
* **Data Hygiene:** Handled missing `gender` (`Prefer not to say`) and `avg_sleep_hours` (median imputation), stripped whitespace, and preserved ordered scales for `night_time_use`, `wellbeing_band` (`Good`, `Moderate`, `At-risk`), `age_group`, and `wake_group`.
* **Baseline Modeling:** Trained a **Random Forest** classifier to predict `wellbeing_band` **without score leakage** (achieving **~56.3% baseline accuracy**), confirming that lifestyle and usage patterns carry measurable—though non-deterministic—signal for burnout risk.

---

## Interactive Dashboard Features

* **12 Analytical Views:** Platform anxiety rankings, sleep decay curves, wellbeing distribution, correlation matrix, primary-purpose impact, `Platform × Night-Time Use` heatmap, wake-up FOMO trends, heavy-user activity buffers, and occupation detox outcomes.
* **Brand-Coded Visual System:** Every platform (`Instagram`, `TikTok`, `YouTube`, `LinkedIn`, `X`, `Facebook`, `Snapchat`, `Reddit`) uses its native color identity for instant pattern recognition.
* **Live Cross-Filtering:** Filter globally by `region`, `occupation`, `age_group`, `uses_screen_time_limits`, and `most_used_platform`, or click any platform bar/badge to cross-filter the entire view.
* **Bring Your Own Data:** Drop `social_media_screentime_mental_health_2026.csv` directly into the browser to recompute every metric client-side—no backend required.

---

## Tech Stack

* **Analysis & Modeling:** Python (`pandas`, `numpy`, `matplotlib`, `seaborn`, `scikit-learn`)
* **Dashboard:** Single-file React (`Tailwind CSS`, interactive SVG/Canvas visualizations, client-side CSV parser)

---

*Built for portfolio and executive storytelling. Open the dashboard, upload the CSV, and explore the drivers behind modern digital burnout.*
