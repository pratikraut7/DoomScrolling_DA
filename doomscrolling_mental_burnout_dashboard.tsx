import React, { useState, useMemo, useRef, useCallback } from 'react';
import {
  Upload, RotateCcw, Sun, Moon, Activity, Clock, AlertTriangle, Users,
  TrendingUp, ShieldCheck, Info, Sparkles, Filter, CheckCircle2, FileSpreadsheet,
  Brain, Smartphone, Zap, ChevronDown, X
} from 'lucide-react';

// ---------------------------------------------------------------------------
// 1. CONSTANTS, BRAND PALETTES & ORDERED CATEGORIES
// ---------------------------------------------------------------------------
const NIGHT_ORDER = ['Never', 'Sometimes', 'Often', 'Every night'];
const WELLBEING_ORDER = ['Good', 'Moderate', 'At-risk'];
const AGE_GROUP_ORDER = ['13-18', '19-25', '26-35', '36-50', '51+'];
const WAKE_GROUP_ORDER = ['0-5m', '6-15m', '16-30m', '30+m'];
const DETOX_ORDER = ['No', 'Yes, failed', 'Yes, succeeded'];

const PLATFORM_BRANDS = {
  Instagram: {
    solid: '#E1306C',
    gradient: 'linear-gradient(135deg, #833AB4 0%, #E1306C 50%, #F77737 100%)',
    svgFill: 'url(#ig-grad)',
    text: '#FFFFFF',
    border: '#E1306C',
    badgeBg: 'bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] text-white',
    short: 'IG',
  },
  TikTok: {
    solid: '#FE2C55',
    gradient: 'linear-gradient(135deg, #111827 0%, #0F172A 45%, #FE2C55 75%, #25F4EE 100%)',
    svgFill: 'url(#tt-grad)',
    text: '#FFFFFF',
    border: '#25F4EE',
    badgeBg: 'bg-slate-950 text-[#25F4EE] ring-1 ring-[#FE2C55]',
    short: 'TT',
  },
  YouTube: {
    solid: '#FF0000',
    gradient: '#FF0000',
    svgFill: '#FF0000',
    text: '#FFFFFF',
    border: '#CC0000',
    badgeBg: 'bg-[#FF0000] text-white',
    short: 'YT',
  },
  LinkedIn: {
    solid: '#0A66C2',
    gradient: '#0A66C2',
    svgFill: '#0A66C2',
    text: '#FFFFFF',
    border: '#0A66C2',
    badgeBg: 'bg-[#0A66C2] text-white',
    short: 'IN',
  },
  'X / Twitter': {
    solid: '#111827',
    gradient: '#111827',
    svgFill: '#111827',
    text: '#FFFFFF',
    border: '#475569',
    badgeBg: 'bg-[#111827] text-white ring-1 ring-slate-500',
    short: 'X',
  },
  Facebook: {
    solid: '#1877F2',
    gradient: '#1877F2',
    svgFill: '#1877F2',
    text: '#FFFFFF',
    border: '#1877F2',
    badgeBg: 'bg-[#1877F2] text-white',
    short: 'FB',
  },
  Snapchat: {
    solid: '#FFFC00',
    gradient: '#FFFC00',
    svgFill: '#FFFC00',
    text: '#0F172A',
    border: '#CA8A04',
    badgeBg: 'bg-[#FFFC00] text-slate-950 ring-1 ring-yellow-500 font-bold',
    short: 'SC',
  },
  Reddit: {
    solid: '#FF4500',
    gradient: '#FF4500',
    svgFill: '#FF4500',
    text: '#FFFFFF',
    border: '#FF4500',
    badgeBg: 'bg-[#FF4500] text-white',
    short: 'RD',
  },
};

const normalizePlatform = (raw) => {
  const p = String(raw || '').trim();
  const lower = p.toLowerCase();
  if (lower.includes('insta')) return 'Instagram';
  if (lower.includes('tiktok') || lower.includes('tik tok')) return 'TikTok';
  if (lower.includes('youtube')) return 'YouTube';
  if (lower.includes('linkedin')) return 'LinkedIn';
  if (lower === 'x' || lower.includes('twitter')) return 'X / Twitter';
  if (lower.includes('facebook') || lower === 'fb') return 'Facebook';
  if (lower.includes('snap')) return 'Snapchat';
  if (lower.includes('reddit')) return 'Reddit';
  return p || 'Other';
};

const WELLBEING_COLORS = {
  Good: '#10B981',
  Moderate: '#F59E0B',
  'At-risk': '#EF4444',
};

const DETOX_COLORS = {
  No: '#64748B',
  'Yes, failed': '#F43F5E',
  'Yes, succeeded': '#10B981',
};

// ---------------------------------------------------------------------------
// 2. DATA CLEANING & SYNTHETIC 7,000-ROW GENERATOR (STATISTICALLY CONSISTENT)
// ---------------------------------------------------------------------------
function getAgeGroup(age) {
  const a = Number(age);
  if (a <= 18) return '13-18';
  if (a <= 25) return '19-25';
  if (a <= 35) return '26-35';
  if (a <= 50) return '36-50';
  return '51+';
}

function getWakeGroup(mins) {
  const m = Number(mins);
  if (m <= 5) return '0-5m';
  if (m <= 15) return '6-15m';
  if (m <= 30) return '16-30m';
  return '30+m';
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function quantile(sorted, q) {
  if (!sorted.length) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

function mean(arr) {
  if (!arr.length) return 0;
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i];
  return sum / arr.length;
}

function pearson(x, y) {
  const n = x.length;
  if (n < 2) return 0;
  const mx = mean(x);
  const my = mean(y);
  let num = 0, dx2 = 0, dy2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx;
    const dy = y[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  const den = Math.sqrt(dx2 * dy2);
  return den === 0 ? 0 : num / den;
}

function cleanRows(rawRows) {
  // Compute median of valid avg_sleep_hours for imputation
  const validSleep = rawRows
    .map((r) => parseFloat(r.avg_sleep_hours))
    .filter((v) => !Number.isNaN(v) && v > 0);
  const sleepMedian = validSleep.length ? median(validSleep) : 6.7;

  return rawRows.map((r, idx) => {
    const age = parseInt(r.age, 10) || 25;
    const genderRaw = String(r.gender ?? '').trim();
    const gender = genderRaw === '' || genderRaw.toLowerCase() === 'nan' ? 'Prefer not to say' : genderRaw;

    const sleepRaw = parseFloat(r.avg_sleep_hours);
    const avg_sleep_hours = Number.isNaN(sleepRaw) || sleepRaw <= 0 ? sleepMedian : sleepRaw;

    const minsWake = parseInt(r.minutes_to_first_check_after_waking, 10);
    const minutes_to_first_check_after_waking = Number.isNaN(minsWake) ? 15 : minsWake;

    const nightRaw = String(r.night_time_use ?? 'Sometimes').trim();
    const night_time_use = NIGHT_ORDER.includes(nightRaw) ? nightRaw : 'Sometimes';

    const wbRaw = String(r.wellbeing_band ?? 'Moderate').trim();
    const wellbeing_band = WELLBEING_ORDER.includes(wbRaw) ? wbRaw : 'Moderate';

    const most_used_platform = normalizePlatform(r.most_used_platform);

    return {
      participant_id: r.participant_id || `P${300000 + idx}`,
      age,
      age_group: getAgeGroup(age),
      gender,
      occupation: String(r.occupation || 'Student').trim(),
      region: String(r.region || 'North America').trim(),
      most_used_platform,
      platforms_used_count: parseInt(r.platforms_used_count, 10) || 3,
      daily_screen_hours: parseFloat(r.daily_screen_hours) || 4.0,
      daily_notifications: parseInt(r.daily_notifications, 10) || 65,
      night_time_use,
      minutes_to_first_check_after_waking,
      wake_group: getWakeGroup(minutes_to_first_check_after_waking),
      primary_purpose: String(r.primary_purpose || 'Entertainment').trim(),
      avg_sleep_hours,
      anxiety_score_0to27: parseFloat(r.anxiety_score_0to27) || 0,
      low_mood_score_0to27: parseFloat(r.low_mood_score_0to27) || 0,
      life_satisfaction_1to10: parseFloat(r.life_satisfaction_1to10) || 5,
      loneliness_1to10: parseFloat(r.loneliness_1to10) || 5,
      self_esteem_1to10: parseFloat(r.self_esteem_1to10) || 5,
      fomo_1to10: parseFloat(r.fomo_1to10) || 5,
      social_comparison_1to10: parseFloat(r.social_comparison_1to10) || 5,
      physical_activity_days_per_week: Math.max(0, Math.min(7, parseInt(r.physical_activity_days_per_week, 10) || 0)),
      uses_screen_time_limits: String(r.uses_screen_time_limits || 'No').trim(),
      attempted_digital_detox: String(r.attempted_digital_detox || 'No').trim(),
      seeks_mental_health_support: String(r.seeks_mental_health_support || 'No').trim(),
      wellbeing_band,
    };
  });
}

// Seeded PRNG (Mulberry32) so the built-in 7,000-row sample is deterministic
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateSampleDataset(count = 7000) {
  const rand = mulberry32(202603);
  const randNorm = () => {
    const u = Math.max(1e-7, rand());
    const v = Math.max(1e-7, rand());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = (arr, weights) => {
    if (!weights) return arr[Math.floor(rand() * arr.length)];
    let r = rand();
    let acc = 0;
    for (let i = 0; i < arr.length; i++) {
      acc += weights[i];
      if (r <= acc) return arr[i];
    }
    return arr[arr.length - 1];
  };

  const platforms = ['Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'X / Twitter', 'Facebook', 'Snapchat', 'Reddit'];
  const platformW = [0.22, 0.21, 0.16, 0.08, 0.10, 0.09, 0.07, 0.07];
  const platformAnxBoost = {
    TikTok: 2.3, Instagram: 2.1, 'X / Twitter': 1.8, Snapchat: 1.3,
    Reddit: 0.9, Facebook: 0.3, YouTube: -0.3, LinkedIn: -0.7,
  };

  const regions = ['North America', 'Europe', 'Asia', 'Latin America', 'Oceania', 'Africa'];
  const occupations = ['Student', 'Full-time employed', 'Freelancer', 'Part-time employed', 'Unemployed'];
  const occW = [0.34, 0.36, 0.12, 0.10, 0.08];
  const purposes = ['Entertainment', 'News & Politics', 'Social Connection', 'Education / Career', 'Content Creation'];
  const purposeAnx = {
    'News & Politics': 2.2, Entertainment: 0.9, 'Content Creation': 1.4,
    'Social Connection': 0.2, 'Education / Career': -0.8,
  };
  const nightW = [0.16, 0.31, 0.29, 0.24];
  const nightIdxSleepDrop = [0, 0.42, 0.95, 1.55];
  const nightIdxAnxBoost = [0, 1.1, 2.5, 4.1];

  const rows = [];
  for (let i = 0; i < count; i++) {
    const age = clamp(Math.round(13 + Math.pow(rand(), 1.18) * 52), 13, 68);
    const occupation = age <= 20 ? 'Student' : pick(occupations, occW);
    const region = pick(regions);
    const gender = rand() < 0.01 ? '' : pick(['Female', 'Male', 'Non-binary'], [0.49, 0.47, 0.04]);
    const most_used_platform = pick(platforms, platformW);
    const primary_purpose = pick(purposes);
    const night_time_use = pick(NIGHT_ORDER, nightW);
    const nIdx = NIGHT_ORDER.indexOf(night_time_use);

    const ageScreenBase = age <= 18 ? 5.9 : age <= 25 ? 6.2 : age <= 35 ? 5.1 : age <= 50 ? 4.2 : 3.4;
    const uses_screen_time_limits = rand() < 0.34 ? 'Yes' : 'No';
    const limitEffect = uses_screen_time_limits === 'Yes' ? -0.9 : 0;

    const daily_screen_hours = Math.round(clamp(ageScreenBase + nIdx * 0.65 + limitEffect + randNorm() * 1.65, 0.8, 12.5) * 10) / 10;
    const daily_notifications = Math.round(clamp(28 + daily_screen_hours * 16 + randNorm() * 28, 8, 280));

    const wakeBias = Math.max(2, 32 - daily_screen_hours * 2.8 - nIdx * 4.5 + randNorm() * 14);
    const minutes_to_first_check_after_waking = Math.round(clamp(wakeBias, 0, 110));
    const wakeIdx = minutes_to_first_check_after_waking <= 5 ? 0 : minutes_to_first_check_after_waking <= 15 ? 1 : minutes_to_first_check_after_waking <= 30 ? 2 : 3;

    const physical_activity_days_per_week = clamp(Math.round(3.6 - daily_screen_hours * 0.2 + randNorm() * 1.7), 0, 7);

    const sleepRaw = 7.75 - nightIdxSleepDrop[nIdx] - daily_screen_hours * 0.14 + physical_activity_days_per_week * 0.08 + randNorm() * 0.72;
    const avg_sleep_hours = rand() < 0.015 ? '' : Math.round(clamp(sleepRaw, 3.2, 10.2) * 10) / 10;

    const anxRaw = 6.8 + daily_screen_hours * 0.95 + nightIdxAnxBoost[nIdx] + (platformAnxBoost[most_used_platform] || 0) + (purposeAnx[primary_purpose] || 0) - physical_activity_days_per_week * 0.35 + (3 - wakeIdx) * 0.6 + randNorm() * 3.2;
    const anxiety_score_0to27 = Math.round(clamp(anxRaw, 0, 27));

    const moodRaw = 5.9 + daily_screen_hours * 0.82 + nIdx * 0.95 + (purposeAnx[primary_purpose] || 0) * 0.7 - physical_activity_days_per_week * 0.45 + randNorm() * 3.1;
    const low_mood_score_0to27 = Math.round(clamp(moodRaw, 0, 27));

    const fomo_1to10 = Math.round(clamp(3.2 + (3 - wakeIdx) * 1.15 + daily_screen_hours * 0.38 + (most_used_platform === 'Instagram' || most_used_platform === 'TikTok' ? 0.9 : 0) + randNorm() * 1.5, 1, 10));
    const social_comparison_1to10 = Math.round(clamp(3.0 + (3 - wakeIdx) * 1.05 + daily_screen_hours * 0.35 + (most_used_platform === 'Instagram' ? 1.2 : 0) + randNorm() * 1.6, 1, 10));
    const life_satisfaction_1to10 = Math.round(clamp(8.1 - anxiety_score_0to27 * 0.14 - low_mood_score_0to27 * 0.15 + physical_activity_days_per_week * 0.28 + randNorm() * 1.3, 1, 10));

    const compositeRisk = anxiety_score_0to27 + low_mood_score_0to27;
    const wellbeing_band = compositeRisk < 18 ? 'Good' : compositeRisk < 30 ? 'Moderate' : 'At-risk';

    const detoxBase = occupation === 'Student' ? [0.42, 0.38, 0.20] : occupation === 'Full-time employed' ? [0.48, 0.28, 0.24] : occupation === 'Freelancer' ? [0.40, 0.31, 0.29] : [0.50, 0.32, 0.18];
    const attempted_digital_detox = pick(DETOX_ORDER, detoxBase);

    rows.push({
      participant_id: `P${300000 + i}`,
      age, gender, occupation, region, most_used_platform,
      platforms_used_count: clamp(Math.round(2 + rand() * 6), 1, 9),
      daily_screen_hours, daily_notifications, night_time_use,
      minutes_to_first_check_after_waking, primary_purpose, avg_sleep_hours,
      anxiety_score_0to27, low_mood_score_0to27, life_satisfaction_1to10,
      loneliness_1to10: clamp(Math.round(4 + randNorm() * 2), 1, 10),
      self_esteem_1to10: clamp(Math.round(6 - social_comparison_1to10 * 0.25 + randNorm() * 1.6), 1, 10),
      fomo_1to10, social_comparison_1to10, physical_activity_days_per_week,
      uses_screen_time_limits, attempted_digital_detox,
      seeks_mental_health_support: wellbeing_band === 'At-risk' && rand() < 0.45 ? 'Yes' : 'No',
      wellbeing_band,
    });
  }
  return cleanRows(rows);
}

// Lightweight RFC-4180 CSV parser (handles quoted fields with commas)
function parseCSV(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((l) => l.trim() !== '');
  if (lines.length < 2) return [];
  const parseLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  };
  const headers = parseLine(lines[0]).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = parseLine(lines[i]);
    if (vals.length < headers.length / 2) continue;
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = vals[j] !== undefined ? vals[j].trim() : '';
    }
    rows.push(obj);
  }
  return cleanRows(rows);
}

// ---------------------------------------------------------------------------
// 3. REUSABLE UI COMPONENTS
// ---------------------------------------------------------------------------
function PlatformBadge({ platform, active, onClick, dark }) {
  const brand = PLATFORM_BRANDS[platform] || { badgeBg: 'bg-slate-600 text-white', short: '?' };
  return (
    <button
      onClick={() => onClick && onClick(platform)}
      title={`Filter by ${platform}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${brand.badgeBg} ${
        active ? 'ring-2 ring-offset-2 ring-sky-400 scale-105' : 'opacity-90 hover:opacity-100 hover:scale-[1.03]'
      } ${dark ? 'ring-offset-slate-900' : 'ring-offset-white'}`}
    >
      <span className="text-[10px] opacity-80">{brand.short}</span>
      <span>{platform}</span>
    </button>
  );
}

function ChartCard({ title, subtitle, badge, children, dark, className = '' }) {
  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 transition-colors flex flex-col justify-between ${
        dark
          ? 'bg-slate-900/75 border-slate-800/90 text-slate-100 shadow-lg shadow-black/20'
          : 'bg-white/90 border-slate-200/90 text-slate-900 shadow-sm'
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm sm:text-base font-bold tracking-tight">{title}</h3>
            {badge && (
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  dark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex-1 w-full min-h-[210px] flex flex-col justify-center">{children}</div>
    </div>
  );
}

function TooltipBox({ tip, dark }) {
  if (!tip) return null;
  return (
    <div
      className={`fixed z-50 pointer-events-none px-3 py-2 rounded-xl border text-xs shadow-xl backdrop-blur-md transition-opacity ${
        dark
          ? 'bg-slate-950/95 border-slate-700 text-slate-100'
          : 'bg-white/95 border-slate-300 text-slate-900'
      }`}
      style={{ left: Math.min(tip.x + 14, window.innerWidth - 230), top: Math.max(tip.y - 14, 12) }}
    >
      <div className="font-bold mb-0.5">{tip.title}</div>
      {tip.lines.map((l, i) => (
        <div key={i} className={`flex justify-between gap-3 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
          <span>{l.label}:</span>
          <span className="font-mono font-semibold">{l.value}</span>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. MAIN DASHBOARD APPLICATION
// ---------------------------------------------------------------------------
export default function App() {
  const [dark, setDark] = useState(true);
  const [dataSource, setDataSource] = useState('sample'); // 'sample' | 'uploaded'
  const [fileName, setFileName] = useState('');
  const [rawData, setRawData] = useState(() => generateSampleDataset(7000));
  const [isDragging, setIsDragging] = useState(false);
  const [tip, setTip] = useState(null);
  const fileInputRef = useRef(null);

  // Global Filters
  const [filters, setFilters] = useState({
    region: 'All',
    occupation: 'All',
    age_group: 'All',
    uses_screen_time_limits: 'All',
    most_used_platform: 'All',
  });

  const handleFile = useCallback((file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const parsed = parseCSV(String(e.target?.result || ''));
      if (parsed.length > 0) {
        setRawData(parsed);
        setDataSource('uploaded');
        setFileName(file.name);
        setFilters({
          region: 'All', occupation: 'All', age_group: 'All',
          uses_screen_time_limits: 'All', most_used_platform: 'All',
        });
      }
    };
    reader.readAsText(file);
  }, []);

  const togglePlatformFilter = useCallback((platform) => {
    setFilters((prev) => ({
      ...prev,
      most_used_platform: prev.most_used_platform === platform ? 'All' : platform,
    }));
  }, []);

  const resetFilters = () => {
    setFilters({
      region: 'All', occupation: 'All', age_group: 'All',
      uses_screen_time_limits: 'All', most_used_platform: 'All',
    });
  };

  // Unique dropdown options
  const options = useMemo(() => {
    const regions = [...new Set(rawData.map((r) => r.region))].sort();
    const occupations = [...new Set(rawData.map((r) => r.occupation))].sort();
    const platforms = Object.keys(PLATFORM_BRANDS).filter((p) =>
      rawData.some((r) => r.most_used_platform === p)
    );
    return { regions, occupations, platforms };
  }, [rawData]);

  // Filtered dataset
  const filtered = useMemo(() => {
    return rawData.filter((r) => {
      if (filters.region !== 'All' && r.region !== filters.region) return false;
      if (filters.occupation !== 'All' && r.occupation !== filters.occupation) return false;
      if (filters.age_group !== 'All' && r.age_group !== filters.age_group) return false;
      if (filters.uses_screen_time_limits !== 'All' && r.uses_screen_time_limits !== filters.uses_screen_time_limits) return false;
      if (filters.most_used_platform !== 'All' && r.most_used_platform !== filters.most_used_platform) return false;
      return true;
    });
  }, [rawData, filters]);

  // Global KPIs
  const kpis = useMemo(() => {
    const n = filtered.length || 1;
    const avgScreen = mean(filtered.map((r) => r.daily_screen_hours));
    const avgSleep = mean(filtered.map((r) => r.avg_sleep_hours));
    const avgAnx = mean(filtered.map((r) => r.anxiety_score_0to27));
    const atRisk = (filtered.filter((r) => r.wellbeing_band === 'At-risk').length / n) * 100;
    return { count: filtered.length, avgScreen, avgSleep, avgAnx, atRisk };
  }, [filtered]);

  // -------------------------------------------------------------------------
  // AGGREGATIONS FOR ALL 12 CHARTS
  // -------------------------------------------------------------------------
  // 1. Platform vs Avg Anxiety
  const platformAnx = useMemo(() => {
    const map = {};
    filtered.forEach((r) => {
      if (!map[r.most_used_platform]) map[r.most_used_platform] = [];
      map[r.most_used_platform].push(r.anxiety_score_0to27);
    });
    return Object.entries(map)
      .map(([platform, arr]) => ({ platform, avg: mean(arr), count: arr.length }))
      .sort((a, b) => b.avg - a.avg);
  }, [filtered]);

  // 2. Night-Time Use vs Avg Sleep Hours
  const nightSleep = useMemo(() => {
    return NIGHT_ORDER.map((label) => {
      const arr = filtered.filter((r) => r.night_time_use === label).map((r) => r.avg_sleep_hours);
      return { label, avg: mean(arr), count: arr.length };
    });
  }, [filtered]);

  // 3. Wellbeing Band vs Daily Screen Hours (Box/Range Summary)
  const wellbeingBox = useMemo(() => {
    return WELLBEING_ORDER.map((band) => {
      const arr = filtered.filter((r) => r.wellbeing_band === band).map((r) => r.daily_screen_hours).sort((a, b) => a - b);
      return {
        band, count: arr.length,
        min: arr[0] ?? 0,
        q1: quantile(arr, 0.25),
        med: quantile(arr, 0.5),
        q3: quantile(arr, 0.75),
        max: arr[arr.length - 1] ?? 0,
      };
    });
  }, [filtered]);

  // 4. Age Group vs Avg Daily Screen Hours
  const ageScreen = useMemo(() => {
    return AGE_GROUP_ORDER.map((g) => {
      const arr = filtered.filter((r) => r.age_group === g).map((r) => r.daily_screen_hours);
      return { group: g, avg: mean(arr), count: arr.length };
    });
  }, [filtered]);

  // 5. Correlation Heatmap
  const corrMatrix = useMemo(() => {
    const cols = [
      { key: 'daily_screen_hours', label: 'Screen Hrs' },
      { key: 'daily_notifications', label: 'Notifs' },
      { key: 'avg_sleep_hours', label: 'Sleep Hrs' },
      { key: 'anxiety_score_0to27', label: 'Anxiety' },
      { key: 'low_mood_score_0to27', label: 'Low Mood' },
      { key: 'fomo_1to10', label: 'FOMO' },
    ];
    const vectors = cols.map((c) => filtered.map((r) => r[c.key]));
    const matrix = cols.map((_, i) => cols.map((__, j) => pearson(vectors[i], vectors[j])));
    return { cols, matrix };
  }, [filtered]);

  // 6. Wellbeing Band Share (Donut)
  const wellbeingShare = useMemo(() => {
    const total = filtered.length || 1;
    return WELLBEING_ORDER.map((band) => {
      const count = filtered.filter((r) => r.wellbeing_band === band).length;
      return { band, count, pct: (count / total) * 100 };
    });
  }, [filtered]);

  // 7. Screen Time Limits vs Wellbeing Band (100% stacked)
  const limitsStack = useMemo(() => {
    return ['Yes', 'No'].map((val) => {
      const subset = filtered.filter((r) => r.uses_screen_time_limits === val);
      const total = subset.length || 1;
      return {
        val, total: subset.length,
        segments: WELLBEING_ORDER.map((band) => {
          const count = subset.filter((r) => r.wellbeing_band === band).length;
          return { band, count, pct: (count / total) * 100 };
        }),
      };
    });
  }, [filtered]);

  // 8. Primary Purpose vs Anxiety & Low Mood
  const purposeGrouped = useMemo(() => {
    const map = {};
    filtered.forEach((r) => {
      if (!map[r.primary_purpose]) map[r.primary_purpose] = { anx: [], mood: [] };
      map[r.primary_purpose].anx.push(r.anxiety_score_0to27);
      map[r.primary_purpose].mood.push(r.low_mood_score_0to27);
    });
    return Object.entries(map)
      .map(([purpose, v]) => ({ purpose, anx: mean(v.anx), mood: mean(v.mood), count: v.anx.length }))
      .sort((a, b) => b.anx - a.anx);
  }, [filtered]);

  // 9. Platform x Night-Time Use Heatmap (Avg Anxiety)
  const platNightHeat = useMemo(() => {
    const plats = Object.keys(PLATFORM_BRANDS).filter((p) =>
      filtered.some((r) => r.most_used_platform === p)
    );
    return plats.map((p) => ({
      platform: p,
      cells: NIGHT_ORDER.map((n) => {
        const arr = filtered
          .filter((r) => r.most_used_platform === p && r.night_time_use === n)
          .map((r) => r.anxiety_score_0to27);
        return { night: n, avg: arr.length ? mean(arr) : null, count: arr.length };
      }),
    }));
  }, [filtered]);

  // 10. Wake-Up Check Group vs FOMO & Social Comparison
  const wakeMulti = useMemo(() => {
    return WAKE_GROUP_ORDER.map((g) => {
      const sub = filtered.filter((r) => r.wake_group === g);
      return {
        group: g, count: sub.length,
        fomo: mean(sub.map((r) => r.fomo_1to10)),
        comp: mean(sub.map((r) => r.social_comparison_1to10)),
      };
    });
  }, [filtered]);

  // 11. Heavy Users (6+ hrs/day): Physical Activity Days vs Low Mood & Life Satisfaction
  const heavyActivity = useMemo(() => {
    const heavy = filtered.filter((r) => r.daily_screen_hours >= 6);
    return [0, 1, 2, 3, 4, 5, 6, 7].map((day) => {
      const sub = heavy.filter((r) => r.physical_activity_days_per_week === day);
      return {
        day, count: sub.length,
        mood: mean(sub.map((r) => r.low_mood_score_0to27)),
        sat: mean(sub.map((r) => r.life_satisfaction_1to10)),
      };
    });
  }, [filtered]);

  // 12. Occupation vs Digital Detox Outcomes (100% stacked horizontal)
  const occDetox = useMemo(() => {
    const occs = [...new Set(filtered.map((r) => r.occupation))].sort();
    return occs.map((occ) => {
      const sub = filtered.filter((r) => r.occupation === occ);
      const total = sub.length || 1;
      return {
        occ, total: sub.length,
        segments: DETOX_ORDER.map((d) => {
          const count = sub.filter((r) => r.attempted_digital_detox === d).length;
          return { label: d, count, pct: (count / total) * 100 };
        }),
      };
    });
  }, [filtered]);

  // Shared SVG gradients for Instagram & TikTok
  const SvgBrandDefs = () => (
    <defs>
      <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#833AB4" />
        <stop offset="50%" stopColor="#E1306C" />
        <stop offset="100%" stopColor="#F77737" />
      </linearGradient>
      <linearGradient id="tt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#25F4EE" />
        <stop offset="48%" stopColor="#0F172A" />
        <stop offset="100%" stopColor="#FE2C55" />
      </linearGradient>
    </defs>
  );

  const showTip = (e, title, lines) => setTip({ x: e.clientX, y: e.clientY, title, lines });
  const hideTip = () => setTip(null);

  const activeFiltersCount = Object.values(filters).filter((v) => v !== 'All').length;
  const topPlatform = platformAnx[0]?.platform || 'TikTok';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        dark ? 'bg-[#070B14] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const f = e.dataTransfer?.files?.[0];
        if (f && f.name.endsWith('.csv')) handleFile(f);
      }}
    >
      {/* Hidden File Picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {/* Drag & Drop Overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-sky-500/20 backdrop-blur-sm flex items-center justify-center border-4 border-dashed border-sky-400 m-4 rounded-3xl pointer-events-none">
          <div className="bg-slate-900 text-white px-8 py-6 rounded-2xl shadow-2xl text-center">
            <FileSpreadsheet className="w-12 h-12 mx-auto mb-2 text-sky-400" />
            <div className="text-lg font-bold">Drop your CSV file to analyze</div>
            <div className="text-xs text-slate-400 mt-1">social_media_screentime_mental_health_2026.csv</div>
          </div>
        </div>
      )}

      {/* Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          dark ? 'bg-[#070B14]/85 border-slate-800/80' : 'bg-white/85 border-slate-200'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#25F4EE] flex items-center justify-center shadow-lg">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight leading-tight">
                Doomscrolling &amp; Mental Burnout Analysis
              </h1>
              <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                Interactive EDA Dashboard &bull; {rawData.length.toLocaleString()} records &bull; 25 features
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#E1306C] to-[#F77737] text-white shadow hover:opacity-95 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload CSV
            </button>
            <button
              onClick={() => setDark((d) => !d)}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                dark ? 'bg-slate-900 border-slate-700 text-amber-300 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title="Toggle Dark / Light Mode"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Data Source Banner */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border text-xs ${
            dataSource === 'uploaded'
              ? dark
                ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : dark
              ? 'bg-amber-950/40 border-amber-700/50 text-amber-200'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {dataSource === 'uploaded' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>
              {dataSource === 'uploaded' ? (
                <>
                  <strong>Live Uploaded CSV Active:</strong> {fileName} ({rawData.length.toLocaleString()} cleaned rows).
                </>
              ) : (
                <>
                  <strong>Built-in 7,000-row sample active:</strong> Statistically consistent schema fallback. Drag &amp; drop or click <strong>Upload CSV</strong> above to load your real <code>social_media_screentime_mental_health_2026.csv</code> instantly.
                </>
              )}
            </span>
          </div>
          {dataSource === 'sample' && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="underline font-semibold cursor-pointer hover:opacity-80"
            >
              Load CSV file
            </button>
          )}
        </div>

        {/* Global Filter Bar */}
        <div
          className={`p-3.5 rounded-2xl border flex flex-wrap items-center gap-3 ${
            dark ? 'bg-slate-900/70 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </div>
          {[
            { key: 'region', label: 'Region', opts: options.regions },
            { key: 'occupation', label: 'Occupation', opts: options.occupations },
            { key: 'age_group', label: 'Age Group', opts: AGE_GROUP_ORDER },
            { key: 'uses_screen_time_limits', label: 'Limits', opts: ['Yes', 'No'] },
            { key: 'most_used_platform', label: 'Platform', opts: options.platforms },
          ].map((f) => (
            <label key={f.key} className="flex items-center gap-1.5 text-xs">
              <span className={dark ? 'text-slate-400' : 'text-slate-500'}>{f.label}:</span>
              <select
                value={filters[f.key]}
                onChange={(e) => setFilters((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium outline-none cursor-pointer ${
                  dark
                    ? 'bg-slate-950 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="All">All</option>
                {f.opts.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </label>
          ))}
          {activeFiltersCount > 0 && (
            <button
              onClick={resetFilters}
              className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset ({activeFiltersCount})
            </button>
          )}
        </div>

        {/* Platform Brand Quick-Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[11px] font-semibold uppercase tracking-wider mr-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Quick Filter:
          </span>
          {options.platforms.map((p) => (
            <PlatformBadge
              key={p}
              platform={p}
              dark={dark}
              active={filters.most_used_platform === p}
              onClick={togglePlatformFilter}
            />
          ))}
          {filters.most_used_platform !== 'All' && (
            <button
              onClick={() => togglePlatformFilter(filters.most_used_platform)}
              className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full border cursor-pointer ${
                dark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {/* Top KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: 'Participants',
              val: kpis.count.toLocaleString(),
              sub: `of ${rawData.length.toLocaleString()} total`,
              icon: Users,
              accent: 'text-sky-400',
            },
            {
              label: 'Avg Daily Screen',
              val: `${kpis.avgScreen.toFixed(2)}h`,
              sub: 'across filtered cohort',
              icon: Smartphone,
              accent: 'text-fuchsia-400',
            },
            {
              label: 'Avg Sleep Hours',
              val: `${kpis.avgSleep.toFixed(2)}h`,
              sub: 'median-imputed nulls',
              icon: Clock,
              accent: 'text-emerald-400',
            },
            {
              label: '% At-Risk Wellbeing',
              val: `${kpis.atRisk.toFixed(1)}%`,
              sub: `Avg anxiety ${kpis.avgAnx.toFixed(1)} / 27`,
              icon: AlertTriangle,
              accent: 'text-rose-400',
            },
          ].map((k, i) => {
            const Icon = k.icon;
            return (
              <div
                key={i}
                className={`rounded-2xl border p-4 transition-colors ${
                  dark ? 'bg-slate-900/75 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-semibold ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {k.label}
                  </span>
                  <Icon className={`w-4 h-4 ${k.accent}`} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono">{k.val}</div>
                <div className={`text-[11px] mt-0.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{k.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Dynamic Takeaway + Model & Methodology Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div
            className={`lg:col-span-2 rounded-2xl border p-4 flex flex-col justify-center ${
              dark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E1306C] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Key Takeaways — Top 3 Burnout Drivers
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className={`p-3 rounded-xl border ${dark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="font-bold mb-0.5">1. Night-Time Use</div>
                <p className={dark ? 'text-slate-400' : 'text-slate-600'}>
                  Users scrolling <em>Every night</em> lose ~1.5 hrs of sleep vs. <em>Never</em>, driving compounding anxiety.
                </p>
              </div>
              <div className={`p-3 rounded-xl border ${dark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="font-bold mb-0.5">2. High-Stimulation Apps</div>
                <p className={dark ? 'text-slate-400' : 'text-slate-600'}>
                  <strong>{topPlatform}</strong> leads average anxiety in the current view ({platformAnx[0]?.avg.toFixed(1) || '—'}/27).
                </p>
              </div>
              <div className={`p-3 rounded-xl border ${dark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="font-bold mb-0.5">3. Wake-Up Checks</div>
                <p className={dark ? 'text-slate-400' : 'text-slate-600'}>
                  Checking within <strong>0-5m</strong> of waking strongly correlates with elevated FOMO &amp; social comparison.
                </p>
              </div>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 flex flex-col justify-between ${
              dark ? 'bg-indigo-950/30 border-indigo-800/60' : 'bg-indigo-50/70 border-indigo-200'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1.5">
                <ShieldCheck className="w-4 h-4" />
                Model &amp; Methodology
              </div>
              <p className={`text-xs leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                Baseline <strong>Random Forest Classifier</strong> predicting <code>wellbeing_band</code> without mental-score leakage (anxiety/mood excluded from features).
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between pt-2 border-t border-indigo-500/20 text-xs">
              <span className={dark ? 'text-slate-400' : 'text-slate-600'}>Notebook CV Accuracy</span>
              <span className="font-mono font-extrabold text-indigo-400 text-sm">~56.3%</span>
            </div>
          </div>
        </div>

        {/* SECTION: OVERVIEW / EASY CHARTS */}
        <div className="pt-2">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Overview Analysis (Charts 1–7)
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* CHART 1: Platform vs Average Anxiety Score */}
            <ChartCard
              title="1. Platform vs. Average Anxiety Score"
              subtitle="Click any bar to cross-filter the dashboard (0–27 scale)"
              badge="Brand Palette"
              dark={dark}
            >
              <svg viewBox="0 0 500 220" className="w-full h-auto">
                <SvgBrandDefs />
                {platformAnx.map((d, i) => {
                  const maxVal = Math.max(18, ...platformAnx.map((x) => x.avg));
                  const barW = 42;
                  const gap = (440 - platformAnx.length * barW) / Math.max(1, platformAnx.length - 1);
                  const x = 35 + i * (barW + gap);
                  const h = (d.avg / maxVal) * 150;
                  const y = 175 - h;
                  const brand = PLATFORM_BRANDS[d.platform] || { svgFill: '#64748B', border: '#475569' };
                  const isDim = filters.most_used_platform !== 'All' && filters.most_used_platform !== d.platform;
                  return (
                    <g
                      key={d.platform}
                      className="cursor-pointer transition-opacity"
                      style={{ opacity: isDim ? 0.3 : 1 }}
                      onClick={() => togglePlatformFilter(d.platform)}
                      onMouseMove={(e) =>
                        showTip(e, d.platform, [
                          { label: 'Avg Anxiety', value: `${d.avg.toFixed(2)} / 27` },
                          { label: 'Users', value: d.count.toLocaleString() },
                        ])
                      }
                      onMouseLeave={hideTip}
                    >
                      <rect
                        x={x} y={y} width={barW} height={Math.max(4, h)} rx={6}
                        fill={brand.svgFill}
                        stroke={d.platform === 'Snapchat' || d.platform === 'X / Twitter' ? brand.border : 'none'}
                        strokeWidth={1.5}
                      />
                      <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="text-[11px] font-mono font-bold" fill={dark ? '#E2E8F0' : '#0F172A'}>
                        {d.avg.toFixed(1)}
                      </text>
                      <text x={x + barW / 2} y={194} textAnchor="middle" className="text-[10px] font-semibold" fill={dark ? '#94A3B8' : '#475569'}>
                        {d.platform === 'X / Twitter' ? 'X' : d.platform}
                      </text>
                    </g>
                  );
                })}
                <line x1="25" y1="175" x2="485" y2="175" stroke={dark ? '#334155' : '#CBD5E1'} strokeWidth="1" />
              </svg>
            </ChartCard>

            {/* CHART 2: Night-Time Use vs Average Sleep Hours */}
            <ChartCard
              title="2. Night-Time Use vs. Avg Sleep Hours"
              subtitle="Ordered progression from Never → Every night"
              badge="Line Chart"
              dark={dark}
            >
              <svg viewBox="0 0 500 220" className="w-full h-auto">
                {[5, 6, 7, 8].map((tick) => {
                  const y = 175 - ((tick - 4.5) / 4) * 145;
                  return (
                    <g key={tick}>
                      <line x1="40" y1={y} x2="470" y2={y} stroke={dark ? '#1E293B' : '#E2E8F0'} strokeDasharray="4 4" />
                      <text x="32" y={y + 4} textAnchor="end" className="text-[10px] font-mono" fill={dark ? '#64748B' : '#94A3B8'}>
                        {tick}h
                      </text>
                    </g>
                  );
                })}
                {(() => {
                  const pts = nightSleep.map((d, i) => ({
                    x: 80 + i * 115,
                    y: 175 - ((d.avg - 4.5) / 4) * 145,
                    ...d,
                  }));
                  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                  return (
                    <>
                      <path d={pathD} fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                      {pts.map((p) => (
                        <g
                          key={p.label}
                          onMouseMove={(e) =>
                            showTip(e, `Night Use: ${p.label}`, [
                              { label: 'Avg Sleep', value: `${p.avg.toFixed(2)} hrs` },
                              { label: 'Users', value: p.count.toLocaleString() },
                            ])
                          }
                          onMouseLeave={hideTip}
                          className="cursor-pointer"
                        >
                          <circle cx={p.x} cy={p.y} r="7" fill="#0EA5E9" stroke={dark ? '#0F172A' : '#FFFFFF'} strokeWidth="2.5" />
                          <text x={p.x} y={p.y - 12} textAnchor="middle" className="text-[11px] font-mono font-bold" fill={dark ? '#E2E8F0' : '#0F172A'}>
                            {p.avg.toFixed(2)}h
                          </text>
                          <text x={p.x} y="198" textAnchor="middle" className="text-[11px] font-semibold" fill={dark ? '#94A3B8' : '#475569'}>
                            {p.label}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </ChartCard>

            {/* CHART 3: Wellbeing Band vs Daily Screen Hours (Box/Range Summary) */}
            <ChartCard
              title="3. Wellbeing Band vs. Daily Screen Hours"
              subtitle="Min, Q1, Median, Q3, and Max distribution"
              badge="Box Summary"
              dark={dark}
            >
              <svg viewBox="0 0 500 220" className="w-full h-auto">
                {[0, 3, 6, 9, 12].map((t) => {
                  const y = 178 - (t / 13) * 150;
                  return (
                    <g key={t}>
                      <line x1="40" y1={y} x2="475" y2={y} stroke={dark ? '#1E293B' : '#E2E8F0'} strokeDasharray="4 4" />
                      <text x="32" y={y + 4} textAnchor="end" className="text-[10px] font-mono" fill={dark ? '#64748B' : '#94A3B8'}>
                        {t}h
                      </text>
                    </g>
                  );
                })}
                {wellbeingBox.map((b, i) => {
                  const cx = 120 + i * 135;
                  const scale = (v) => 178 - (v / 13) * 150;
                  const col = WELLBEING_COLORS[b.band];
                  return (
                    <g
                      key={b.band}
                      className="cursor-pointer"
                      onMouseMove={(e) =>
                        showTip(e, `Wellbeing: ${b.band}`, [
                          { label: 'Median', value: `${b.med.toFixed(1)}h` },
                          { label: 'IQR (Q1–Q3)', value: `${b.q1.toFixed(1)}–${b.q3.toFixed(1)}h` },
                          { label: 'Min–Max', value: `${b.min.toFixed(1)}–${b.max.toFixed(1)}h` },
                          { label: 'Users', value: b.count.toLocaleString() },
                        ])
                      }
                      onMouseLeave={hideTip}
                    >
                      <line x1={cx} y1={scale(b.min)} x2={cx} y2={scale(b.max)} stroke={col} strokeWidth="2" />
                      <line x1={cx - 14} y1={scale(b.min)} x2={cx + 14} y2={scale(b.min)} stroke={col} strokeWidth="2" />
                      <line x1={cx - 14} y1={scale(b.max)} x2={cx + 14} y2={scale(b.max)} stroke={col} strokeWidth="2" />
                      <rect
                        x={cx - 28} y={scale(b.q3)} width={56} height={Math.max(4, scale(b.q1) - scale(b.q3))}
                        rx={5} fill={col} fillOpacity="0.28" stroke={col} strokeWidth="2"
                      />
                      <line x1={cx - 28} y1={scale(b.med)} x2={cx + 28} y2={scale(b.med)} stroke={dark ? '#FFFFFF' : '#0F172A'} strokeWidth="2.5" />
                      <text x={cx} y={scale(b.max) - 6} textAnchor="middle" className="text-[10px] font-mono" fill={dark ? '#CBD5E1' : '#334155'}>
                        med {b.med.toFixed(1)}h
                      </text>
                      <text x={cx} y="198" textAnchor="middle" className="text-[11px] font-semibold" fill={dark ? '#94A3B8' : '#475569'}>
                        {b.band}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </ChartCard>

            {/* CHART 4: Age Group vs Avg Daily Screen Hours */}
            <ChartCard
              title="4. Age Group vs. Avg Daily Screen Hours"
              subtitle="Peak usage concentrated among 13–25 cohorts"
              badge="Bar Chart"
              dark={dark}
            >
              <svg viewBox="0 0 500 220" className="w-full h-auto">
                {ageScreen.map((d, i) => {
                  const maxVal = Math.max(8, ...ageScreen.map((x) => x.avg));
                  const barW = 54;
                  const x = 48 + i * 86;
                  const h = (d.avg / maxVal) * 148;
                  const y = 175 - h;
                  return (
                    <g
                      key={d.group}
                      className="cursor-pointer"
                      onMouseMove={(e) =>
                        showTip(e, `Age ${d.group}`, [
                          { label: 'Avg Screen', value: `${d.avg.toFixed(2)} hrs/day` },
                          { label: 'Users', value: d.count.toLocaleString() },
                        ])
                      }
                      onMouseLeave={hideTip}
                    >
                      <rect x={x} y={y} width={barW} height={Math.max(4, h)} rx={6} fill="#8B5CF6" fillOpacity={0.85} />
                      <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="text-[11px] font-mono font-bold" fill={dark ? '#E2E8F0' : '#0F172A'}>
                        {d.avg.toFixed(1)}h
                      </text>
                      <text x={x + barW / 2} y="196" textAnchor="middle" className="text-[11px] font-semibold" fill={dark ? '#94A3B8' : '#475569'}>
                        {d.group}
                      </text>
                    </g>
                  );
                })}
                <line x1="25" y1="175" x2="480" y2="175" stroke={dark ? '#334155' : '#CBD5E1'} />
              </svg>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
            {/* CHART 5: Correlation Heatmap */}
            <ChartCard
              title="5. Correlation Heatmap"
              subtitle="Pearson r across 6 core numeric signals"
              badge="Matrix"
              dark={dark}
              className="lg:col-span-2"
            >
              <div className="overflow-x-auto">
                <div className="min-w-[420px]">
                  <div className="grid grid-cols-7 gap-1 text-[10px] font-semibold mb-1">
                    <div />
                    {corrMatrix.cols.map((c) => (
                      <div key={c.key} className="text-center truncate text-slate-400">{c.label}</div>
                    ))}
                  </div>
                  {corrMatrix.cols.map((row, i) => (
                    <div key={row.key} className="grid grid-cols-7 gap-1 mb-1">
                      <div className="text-[10px] font-semibold flex items-center pr-1 truncate text-slate-400">{row.label}</div>
                      {corrMatrix.matrix[i].map((val, j) => {
                        const abs = Math.abs(val);
                        const bg =
                          val >= 0
                            ? `rgba(239, 68, 68, ${Math.max(0.1, abs * 0.85)})`
                            : `rgba(56, 189, 248, ${Math.max(0.1, abs * 0.85)})`;
                        return (
                          <div
                            key={j}
                            style={{ backgroundColor: bg }}
                            onMouseMove={(e) =>
                              showTip(e, `${row.label} × ${corrMatrix.cols[j].label}`, [
                                { label: 'Pearson r', value: val.toFixed(3) },
                              ])
                            }
                            onMouseLeave={hideTip}
                            className="h-8 rounded-md flex items-center justify-center text-[11px] font-mono font-bold text-white cursor-pointer"
                          >
                            {val.toFixed(2)}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </ChartCard>

            {/* CHART 6: Wellbeing Band Share (Donut) */}
            <ChartCard
              title="6. Wellbeing Band Share"
              subtitle="Distribution of cohort wellbeing"
              badge="Donut"
              dark={dark}
            >
              <div className="flex items-center justify-center gap-5 flex-wrap">
                <svg viewBox="0 0 180 180" className="w-40 h-40">
                  {(() => {
                    const r = 64;
                    const circ = 2 * Math.PI * r;
                    let offset = 0;
                    return wellbeingShare.map((s) => {
                      const dash = (s.pct / 100) * circ;
                      const el = (
                        <circle
                          key={s.band}
                          cx="90" cy="90" r={r}
                          fill="none"
                          stroke={WELLBEING_COLORS[s.band]}
                          strokeWidth="22"
                          strokeDasharray={`${dash} ${circ - dash}`}
                          strokeDashoffset={-offset}
                          transform="rotate(-90 90 90)"
                          className="cursor-pointer transition-opacity hover:opacity-80"
                          onMouseMove={(e) =>
                            showTip(e, s.band, [
                              { label: 'Share', value: `${s.pct.toFixed(1)}%` },
                              { label: 'Users', value: s.count.toLocaleString() },
                            ])
                          }
                          onMouseLeave={hideTip}
                        />
                      );
                      offset += dash;
                      return el;
                    });
                  })()}
                  <text x="90" y="88" textAnchor="middle" className="text-lg font-extrabold font-mono" fill={dark ? '#FFFFFF' : '#0F172A'}>
                    {filtered.length.toLocaleString()}
                  </text>
                  <text x="90" y="104" textAnchor="middle" className="text-[10px]" fill={dark ? '#94A3B8' : '#64748B'}>
                    users
                  </text>
                </svg>
                <div className="space-y-2 text-xs">
                  {wellbeingShare.map((s) => (
                    <div key={s.band} className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: WELLBEING_COLORS[s.band] }} />
                      <span className="font-semibold w-16">{s.band}</span>
                      <span className="font-mono">{s.pct.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </ChartCard>
          </div>

          {/* CHART 7: Screen Time Limits vs Wellbeing Band */}
          <div className="mt-4">
            <ChartCard
              title="7. Screen Time Limits vs. Wellbeing Band"
              subtitle="100% stacked share comparing users with vs. without active screen-time limits"
              badge="100% Stacked"
              dark={dark}
            >
              <div className="space-y-4">
                {limitsStack.map((row) => (
                  <div key={row.val}>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span>Uses Screen-Time Limits: <strong>{row.val}</strong></span>
                      <span className="text-slate-400 font-mono">n={row.total.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-9 rounded-xl overflow-hidden flex">
                      {row.segments.map((seg) => (
                        <div
                          key={seg.band}
                          style={{ width: `${seg.pct}%`, backgroundColor: WELLBEING_COLORS[seg.band] }}
                          onMouseMove={(e) =>
                            showTip(e, `Limits: ${row.val} • ${seg.band}`, [
                              { label: 'Share', value: `${seg.pct.toFixed(1)}%` },
                              { label: 'Count', value: seg.count.toLocaleString() },
                            ])
                          }
                          onMouseLeave={hideTip}
                          className="h-full flex items-center justify-center text-[11px] font-mono font-bold text-white cursor-pointer transition-opacity hover:opacity-90"
                        >
                          {seg.pct > 8 ? `${seg.pct.toFixed(1)}%` : ''}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        </div>

        {/* SECTION: INTERMEDIATE / DEEP-DIVE CHARTS */}
        <div className="pt-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4" /> Deep-Dive Behavioral Analysis (Charts 8–12)
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* CHART 8: Primary Purpose vs Anxiety & Low Mood */}
            <ChartCard
              title="8. Primary Purpose vs. Anxiety & Low Mood"
              subtitle="Grouped average scores (0–27 scale)"
              badge="Grouped Bar"
              dark={dark}
            >
              <svg viewBox="0 0 520 220" className="w-full h-auto">
                {purposeGrouped.map((d, i) => {
                  const maxV = Math.max(18, ...purposeGrouped.map((x) => Math.max(x.anx, x.mood)));
                  const base = 36 + i * 96;
                  const h1 = (d.anx / maxV) * 140;
                  const h2 = (d.mood / maxV) * 140;
                  return (
                    <g
                      key={d.purpose}
                      className="cursor-pointer"
                      onMouseMove={(e) =>
                        showTip(e, d.purpose, [
                          { label: 'Avg Anxiety', value: `${d.anx.toFixed(2)}` },
                          { label: 'Avg Low Mood', value: `${d.mood.toFixed(2)}` },
                          { label: 'Users', value: d.count.toLocaleString() },
                        ])
                      }
                      onMouseLeave={hideTip}
                    >
                      <rect x={base} y={170 - h1} width="26" height={Math.max(3, h1)} rx="4" fill="#F97316" />
                      <rect x={base + 30} y={170 - h2} width="26" height={Math.max(3, h2)} rx="4" fill="#06B6D4" />
                      <text x={base + 28} y="192" textAnchor="middle" className="text-[9.5px] font-semibold" fill={dark ? '#94A3B8' : '#475569'}>
                        {d.purpose.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
                <line x1="25" y1="170" x2="505" y2="170" stroke={dark ? '#334155' : '#CBD5E1'} />
              </svg>
              <div className="flex justify-center gap-4 text-[11px] mt-1">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#F97316]" /> Anxiety</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#06B6D4]" /> Low Mood</span>
              </div>
            </ChartCard>

            {/* CHART 9: Platform x Night-Time Use Heatmap */}
            <ChartCard
              title="9. Platform × Night-Time Use Heatmap"
              subtitle="Average anxiety score (0–27) — click row to filter platform"
              badge="Brand Heatmap"
              dark={dark}
            >
              <div className="overflow-x-auto">
                <div className="min-w-[380px]">
                  <div className="grid grid-cols-5 gap-1.5 text-[10px] font-semibold mb-1.5 text-slate-400">
                    <div>Platform</div>
                    {NIGHT_ORDER.map((n) => (
                      <div key={n} className="text-center">{n}</div>
                    ))}
                  </div>
                  {platNightHeat.map((row) => {
                    const isDim = filters.most_used_platform !== 'All' && filters.most_used_platform !== row.platform;
                    return (
                      <div
                        key={row.platform}
                        className="grid grid-cols-5 gap-1.5 mb-1.5 items-center transition-opacity"
                        style={{ opacity: isDim ? 0.35 : 1 }}
                      >
                        <div className="truncate">
                          <PlatformBadge
                            platform={row.platform}
                            dark={dark}
                            active={filters.most_used_platform === row.platform}
                            onClick={togglePlatformFilter}
                          />
                        </div>
                        {row.cells.map((c) => {
                          const norm = c.avg !== null ? Math.min(1, Math.max(0, (c.avg - 7) / 14)) : 0;
                          const bg = c.avg === null ? 'rgba(100,116,139,0.2)' : `rgba(225, 48, 108, ${0.18 + norm * 0.78})`;
                          return (
                            <div
                              key={c.night}
                              style={{ backgroundColor: bg }}
                              onMouseMove={(e) =>
                                c.avg !== null &&
                                showTip(e, `${row.platform} • ${c.night}`, [
                                  { label: 'Avg Anxiety', value: `${c.avg.toFixed(2)} / 27` },
                                  { label: 'Users', value: c.count.toLocaleString() },
                                ])
                              }
                              onMouseLeave={hideTip}
                              className="h-7 rounded-lg flex items-center justify-center text-[11px] font-mono font-bold text-white cursor-pointer"
                            >
                              {c.avg !== null ? c.avg.toFixed(1) : '—'}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </ChartCard>

            {/* CHART 10: Wake-Up Check Group vs FOMO & Social Comparison */}
            <ChartCard
              title="10. Wake-Up Check Group vs. FOMO & Comparison"
              subtitle="First phone check after waking (1–10 scale)"
              badge="Multi-Line"
              dark={dark}
            >
              <svg viewBox="0 0 500 220" className="w-full h-auto">
                {[3, 5, 7, 9].map((t) => {
                  const y = 175 - ((t - 2) / 8) * 145;
                  return (
                    <g key={t}>
                      <line x1="36" y1={y} x2="475" y2={y} stroke={dark ? '#1E293B' : '#E2E8F0'} strokeDasharray="4 4" />
                      <text x="28" y={y + 4} textAnchor="end" className="text-[10px] font-mono" fill={dark ? '#64748B' : '#94A3B8'}>{t}</text>
                    </g>
                  );
                })}
                {(() => {
                  const pts = wakeMulti.map((d, i) => ({
                    x: 82 + i * 114,
                    yf: 175 - ((d.fomo - 2) / 8) * 145,
                    yc: 175 - ((d.comp - 2) / 8) * 145,
                    ...d,
                  }));
                  const pf = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.yf}`).join(' ');
                  const pc = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.yc}`).join(' ');
                  return (
                    <>
                      <path d={pf} fill="none" stroke="#E1306C" strokeWidth="3" />
                      <path d={pc} fill="none" stroke="#25F4EE" strokeWidth="3" />
                      {pts.map((p) => (
                        <g
                          key={p.group}
                          className="cursor-pointer"
                          onMouseMove={(e) =>
                            showTip(e, `Wake Check: ${p.group}`, [
                              { label: 'FOMO', value: `${p.fomo.toFixed(2)} / 10` },
                              { label: 'Social Comp.', value: `${p.comp.toFixed(2)} / 10` },
                              { label: 'Users', value: p.count.toLocaleString() },
                            ])
                          }
                          onMouseLeave={hideTip}
                        >
                          <circle cx={p.x} cy={p.yf} r="6" fill="#E1306C" stroke={dark ? '#0F172A' : '#FFF'} strokeWidth="2" />
                          <circle cx={p.x} cy={p.yc} r="6" fill="#25F4EE" stroke={dark ? '#0F172A' : '#FFF'} strokeWidth="2" />
                          <text x={p.x} y="198" textAnchor="middle" className="text-[11px] font-semibold" fill={dark ? '#94A3B8' : '#475569'}>
                            {p.group}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
              <div className="flex justify-center gap-4 text-[11px] mt-1">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#E1306C]" /> FOMO (1–10)</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#25F4EE]" /> Social Comparison (1–10)</span>
              </div>
            </ChartCard>

            {/* CHART 11: Heavy Users (6+ hrs/day) Activity vs Low Mood & Life Satisfaction */}
            <ChartCard
              title="11. Heavy Users (6+ hrs/day): Activity Impact"
              subtitle="Physical activity days/week vs. Low Mood (0–27) & Life Satisfaction (1–10)"
              badge="Dual-Series"
              dark={dark}
            >
              <svg viewBox="0 0 500 220" className="w-full h-auto">
                {(() => {
                  const pts = heavyActivity.map((d, i) => ({
                    x: 52 + i * 58,
                    ym: 175 - (d.mood / 20) * 140,
                    ys: 175 - (d.sat / 10) * 140,
                    ...d,
                  }));
                  const pm = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.ym}`).join(' ');
                  const ps = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.ys}`).join(' ');
                  return (
                    <>
                      <path d={pm} fill="none" stroke="#F43F5E" strokeWidth="3" />
                      <path d={ps} fill="none" stroke="#10B981" strokeWidth="3" />
                      {pts.map((p) => (
                        <g
                          key={p.day}
                          className="cursor-pointer"
                          onMouseMove={(e) =>
                            showTip(e, `Activity: ${p.day} days/wk`, [
                              { label: 'Low Mood', value: `${p.mood.toFixed(2)} / 27` },
                              { label: 'Life Sat.', value: `${p.sat.toFixed(2)} / 10` },
                              { label: 'Heavy Users', value: p.count.toLocaleString() },
                            ])
                          }
                          onMouseLeave={hideTip}
                        >
                          <circle cx={p.x} cy={p.ym} r="5" fill="#F43F5E" />
                          <circle cx={p.x} cy={p.ys} r="5" fill="#10B981" />
                          <text x={p.x} y="198" textAnchor="middle" className="text-[11px] font-mono" fill={dark ? '#94A3B8' : '#475569'}>
                            {p.day}d
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
                <line x1="25" y1="175" x2="480" y2="175" stroke={dark ? '#334155' : '#CBD5E1'} />
              </svg>
              <div className="flex justify-center gap-4 text-[11px] mt-1">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" /> Low Mood (0–27)</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" /> Life Satisfaction (1–10)</span>
              </div>
            </ChartCard>
          </div>

          {/* CHART 12: Occupation vs Digital Detox Outcomes */}
          <div className="mt-4">
            <ChartCard
              title="12. Occupation vs. Digital Detox Outcomes"
              subtitle="100% stacked horizontal bar comparing attempted detox success rates"
              badge="100% Horizontal"
              dark={dark}
            >
              <div className="space-y-3">
                {occDetox.map((row) => (
                  <div key={row.occ} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <div className="col-span-4 sm:col-span-3 font-semibold truncate">{row.occ}</div>
                    <div className="col-span-8 sm:col-span-9 flex h-7 rounded-lg overflow-hidden">
                      {row.segments.map((seg) => (
                        <div
                          key={seg.label}
                          style={{ width: `${seg.pct}%`, backgroundColor: DETOX_COLORS[seg.label] }}
                          onMouseMove={(e) =>
                            showTip(e, `${row.occ} • ${seg.label}`, [
                              { label: 'Share', value: `${seg.pct.toFixed(1)}%` },
                              { label: 'Users', value: seg.count.toLocaleString() },
                            ])
                          }
                          onMouseLeave={hideTip}
                          className="h-full flex items-center justify-center text-[10px] font-mono font-bold text-white cursor-pointer hover:opacity-90"
                        >
                          {seg.pct > 10 ? `${seg.pct.toFixed(0)}%` : ''}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-5 text-[11px] mt-4">
                {DETOX_ORDER.map((d) => (
                  <span key={d} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: DETOX_COLORS[d] }} /> {d}
                  </span>
                ))}
              </div>
            </ChartCard>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className={`max-w-[1440px] mx-auto px-4 sm:px-6 py-6 text-center text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
        Doomscrolling &amp; Mental Burnout Analysis &bull; Built with React, Tailwind CSS &amp; Interactive Brand-Themed SVG Visualizations
      </footer>

      <TooltipBox tip={tip} dark={dark} />
    </div>
  );
}