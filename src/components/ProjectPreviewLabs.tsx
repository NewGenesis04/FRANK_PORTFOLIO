import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, AlertTriangle, CheckCircle2, MapPin, ScanLine, Sprout } from 'lucide-react';
import type { profile } from '../data/profile';

type ProjectItem = (typeof profile.projects)[number];

/* -------------------------------------------------------------------------- */
/* 1. NeuroScanAI — Interactive 4-Class Brain MRI Classifier + Grad-CAM Sweep */
/* -------------------------------------------------------------------------- */

interface MriSample {
  id: 'glioma' | 'meningioma' | 'pituitary' | 'clean';
  label: string;
  scanCode: string;
  hasTumor: boolean;
  roi?: { cx: number; cy: number; r: number; tag: string };
  latencyMs: number;
  probs: { label: string; pct: number }[];
}

const MRI_SAMPLES: MriSample[] = [
  {
    id: 'glioma',
    label: 'Glioma',
    scanCode: 'T1C · SLICE 14',
    hasTumor: true,
    roi: { cx: 136, cy: 48, r: 15, tag: 'FRONTAL ROI' },
    latencyMs: 42,
    probs: [
      { label: 'Glioma', pct: 97.8 },
      { label: 'Meningioma', pct: 1.4 },
      { label: 'Pituitary', pct: 0.5 },
      { label: 'No Tumor', pct: 0.3 },
    ],
  },
  {
    id: 'meningioma',
    label: 'Meningioma',
    scanCode: 'T1C · SLICE 09',
    hasTumor: true,
    roi: { cx: 76, cy: 42, r: 13, tag: 'DURAL EDGE' },
    latencyMs: 39,
    probs: [
      { label: 'Meningioma', pct: 96.9 },
      { label: 'Glioma', pct: 1.9 },
      { label: 'No Tumor', pct: 0.8 },
      { label: 'Pituitary', pct: 0.4 },
    ],
  },
  {
    id: 'pituitary',
    label: 'Pituitary',
    scanCode: 'T1C · SLICE 21',
    hasTumor: true,
    roi: { cx: 110, cy: 66, r: 11, tag: 'SELLAR ROI' },
    latencyMs: 44,
    probs: [
      { label: 'Pituitary', pct: 98.1 },
      { label: 'Meningioma', pct: 1.1 },
      { label: 'Glioma', pct: 0.5 },
      { label: 'No Tumor', pct: 0.3 },
    ],
  },
  {
    id: 'clean',
    label: 'Clean',
    scanCode: 'T1C · SLICE 18',
    hasTumor: false,
    latencyMs: 36,
    probs: [
      { label: 'No Tumor', pct: 98.6 },
      { label: 'Glioma', pct: 0.7 },
      { label: 'Meningioma', pct: 0.5 },
      { label: 'Pituitary', pct: 0.2 },
    ],
  },
];

function NeuroScanLab() {
  const [sample, setSample] = useState<MriSample>(MRI_SAMPLES[0]);

  return (
    <div className="space-y-4">
      {/* Sample Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="MRI sample scans">
          {MRI_SAMPLES.map((item) => {
            const active = sample.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSample(item)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber text-[#0D0D0F] font-semibold'
                    : 'border border-ink/12 bg-ground text-ink-muted hover:border-ink/28 hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="font-mono-tech text-[10.5px] text-ink-subtle">
          {sample.scanCode}
        </span>
      </div>

      {/* Axial MRI Viewport with Animated Scan Sweep + Grad-CAM ROI */}
      <div className="relative overflow-hidden rounded-xl border hairline bg-console p-4">
        <div className="flex items-center justify-between font-mono-tech text-[10px] text-ink-subtle mb-2">
          <span className="inline-flex items-center gap-1.5">
            <ScanLine className="h-3 w-3 text-amber" />
            GRAD-CAM · AXIAL VIEW
          </span>
          <span className={sample.hasTumor ? 'text-amber' : 'text-ink-muted'}>
            {sample.hasTumor ? 'LESION LOCALIZED' : 'CLEAR SCAN'}
          </span>
        </div>

        <div className="relative flex items-center justify-center py-1">
          {/* Animated horizontal scan sweep on sample change */}
          <motion.div
            key={sample.id}
            initial={{ top: '0%', opacity: 0.85 }}
            animate={{ top: '100%', opacity: 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 h-[2px] z-10 bg-gradient-to-r from-transparent via-amber to-transparent shadow-[0_0_12px_var(--theme-amber)]"
          />

          <svg viewBox="0 0 220 128" className="h-[124px] w-full max-w-[240px] text-ink" aria-hidden="true">
            <defs>
              <radialGradient id="gradcam-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--theme-amber)" stopOpacity="0.65" />
                <stop offset="55%" stopColor="var(--theme-amber)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--theme-amber)" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle radiology calibration axes */}
            <line x1="110" y1="6" x2="110" y2="122" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2 3" />
            <line x1="28" y1="64" x2="192" y2="64" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2 3" />
            <text x="14" y="67" fill="currentColor" fillOpacity="0.32" fontSize="7.5" fontFamily="monospace">L</text>
            <text x="199" y="67" fill="currentColor" fillOpacity="0.32" fontSize="7.5" fontFamily="monospace">R</text>

            {/* Outer cranial vault */}
            <ellipse cx="110" cy="64" rx="64" ry="52" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.2" fill="none" />
            <ellipse cx="110" cy="64" rx="56" ry="44" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" fill="currentColor" fillOpacity="0.03" />

            {/* Left & Right cerebral hemisphere contours */}
            <path
              d="M107 24 C84 25, 62 40, 61 64 C60 88, 82 104, 107 104 C103 92, 103 78, 106 64 C103 50, 103 36, 107 24 Z"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M113 24 C136 25, 158 40, 159 64 C160 88, 138 104, 113 104 C117 92, 117 78, 114 64 C117 50, 117 36, 113 24 Z"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1"
              fill="none"
            />

            {/* Cortical sulci hints */}
            <path d="M76 44 Q86 50 78 59 M74 74 Q86 79 80 88 M144 44 Q134 50 142 59 M146 74 Q134 79 140 88" stroke="currentColor" strokeOpacity="0.13" strokeWidth="1" fill="none" strokeLinecap="round" />

            {/* Ventricles (butterfly silhouette) */}
            <path
              d="M106 50 C98 54, 96 62, 101 72 C104 68, 106 62, 107 56 Z M114 50 C122 54, 124 62, 119 72 C116 68, 114 62, 113 56 Z"
              fill="currentColor"
              fillOpacity="0.14"
            />

            {/* Grad-CAM Heatmap + Reticle (ONLY when tumor is present) */}
            <AnimatePresence mode="wait">
              {sample.hasTumor && sample.roi && (
                <motion.g
                  key={sample.id}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.35, delay: 0.16 }}
                  style={{ transformOrigin: `${sample.roi.cx}px ${sample.roi.cy}px` }}
                >
                  <circle cx={sample.roi.cx} cy={sample.roi.cy} r={sample.roi.r * 1.65} fill="url(#gradcam-glow)" />
                  <circle
                    cx={sample.roi.cx}
                    cy={sample.roi.cy}
                    r={sample.roi.r * 0.72}
                    stroke="var(--theme-amber)"
                    strokeWidth="1.4"
                    strokeDasharray="3 2"
                    fill="var(--theme-amber)"
                    fillOpacity="0.16"
                  />
                  <circle cx={sample.roi.cx} cy={sample.roi.cy} r="2.6" fill="var(--theme-amber)" />
                  <text
                    x={sample.roi.cx > 110 ? sample.roi.cx + 15 : sample.roi.cx - 46}
                    y={sample.roi.cy - 8}
                    fill="var(--theme-amber)"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {sample.roi.tag}
                  </text>
                </motion.g>
              )}
            </AnimatePresence>
          </svg>
        </div>
      </div>

      {/* Animated 4-Class Softmax Confidence Bars */}
      <div className="space-y-2">
        {sample.probs.map((c, idx) => {
          const isTop = idx === 0;
          return (
            <div key={c.label} className="space-y-1">
              <div className="flex justify-between font-mono-tech text-[11px] tabular-nums">
                <span className={isTop ? 'text-ink font-medium' : 'text-ink-subtle'}>
                  {c.label}
                </span>
                <span className={isTop ? 'text-amber font-medium' : 'text-ink-faint'}>
                  {c.pct.toFixed(1)}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-track overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${Math.max(3, c.pct)}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full ${isTop ? 'bg-amber' : 'bg-track-muted'}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Telemetry Footer */}
      <div className="flex items-center justify-between pt-2 border-t hairline font-mono-tech text-[10.5px] text-ink-subtle">
        <span>VGG16 · Transfer Learning</span>
        <span className="text-ink-muted">{sample.latencyMs} ms · ~98% val acc</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. DFA23 Fraud Detection — CatBoost Anomaly & Lag-Feature Inspector        */
/* -------------------------------------------------------------------------- */

interface FraudScenario {
  id: 'velocity' | 'card-test' | 'normal';
  label: string;
  riskScore: number;
  flagged: boolean;
  summary: string;
  bars: number[];
  drivers: { feature: string; value: string; impact: number }[];
}

const FRAUD_SCENARIOS: FraudScenario[] = [
  {
    id: 'velocity',
    label: 'Velocity Spike',
    riskScore: 0.94,
    flagged: true,
    summary: '2 anomalous bursts above 0.72 cutoff',
    bars: [18, 22, 16, 26, 24, 94, 21, 19, 32, 88, 20, 24],
    drivers: [
      { feature: 'tx_count_lag_1h', value: '+4.2σ', impact: 92 },
      { feature: 'amt_vs_30d_mean', value: '8.6×', impact: 78 },
      { feature: 'device_switch_gap', value: '140s', impact: 54 },
    ],
  },
  {
    id: 'card-test',
    label: '3AM Card Test',
    riskScore: 0.89,
    flagged: true,
    summary: 'Micro-auth probe followed by high-value debit',
    bars: [12, 14, 15, 42, 48, 52, 91, 86, 30, 18, 16, 15],
    drivers: [
      { feature: 'hour_of_day_zscore', value: '03:14 WAT', impact: 85 },
      { feature: 'small_tx_burst_15m', value: '6 probes', impact: 81 },
      { feature: 'merchant_cat_novelty', value: '0.96', impact: 64 },
    ],
  },
  {
    id: 'normal',
    label: 'Normal POS',
    riskScore: 0.06,
    flagged: false,
    summary: 'Within historical cardholder cadence',
    bars: [22, 26, 19, 28, 31, 24, 20, 27, 23, 25, 21, 18],
    drivers: [
      { feature: 'tx_count_lag_1h', value: '0.4σ', impact: 14 },
      { feature: 'amt_vs_30d_mean', value: '1.1×', impact: 18 },
      { feature: 'merchant_repeat_rate', value: '94%', impact: 10 },
    ],
  },
];

function FraudDetectionLab() {
  const [scenario, setScenario] = useState<FraudScenario>(FRAUD_SCENARIOS[0]);

  return (
    <div className="space-y-4">
      {/* Scenario Pills */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Fraud transaction scenarios">
        {FRAUD_SCENARIOS.map((item) => {
          const active = scenario.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setScenario(item)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-amber text-[#0D0D0F] font-semibold'
                  : 'border border-ink/12 bg-ground text-ink-muted hover:border-ink/28 hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Live Risk Score + Threshold Bar Chart */}
      <div className="rounded-xl border hairline bg-console p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-wider text-ink-subtle">
              CatBoost Risk Score
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono-tech text-[24px] font-semibold leading-none tabular-nums text-ink">
                {scenario.riskScore.toFixed(2)}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-mono-tech text-[10.5px] font-medium ${
                  scenario.flagged ? 'text-amber' : 'text-ink-muted'
                }`}
              >
                {scenario.flagged ? (
                  <AlertTriangle className="h-3 w-3" />
                ) : (
                  <CheckCircle2 className="h-3 w-3" />
                )}
                {scenario.flagged ? 'FLAGGED' : 'CLEARED'}
              </span>
            </div>
          </div>
          <span className="font-mono-tech text-[10px] text-ink-faint">
            cutoff 0.72
          </span>
        </div>

        {/* 12-window velocity chart with 0.72 cutoff line */}
        <div className="relative pt-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-amber/45"
            style={{ top: '34%' }}
          />
          <div className="flex items-end justify-between gap-1.5 h-[88px]">
            {scenario.bars.map((val, idx) => {
              const isAnomaly = val >= 72;
              return (
                <div key={idx} className="flex-1 h-full flex items-end">
                  <motion.div
                    initial={false}
                    animate={{ height: `${val}%` }}
                    transition={{ duration: 0.4, delay: idx * 0.015, ease: [0.22, 1, 0.36, 1] }}
                    className={`w-full rounded-[3px] ${
                      isAnomaly ? 'bg-amber' : 'bg-ink/20'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-between font-mono-tech text-[10px] text-ink-faint">
          <span>t-24h</span>
          <span className="text-ink-muted">{scenario.summary}</span>
          <span>now</span>
        </div>
      </div>

      {/* Top Lag-Feature Drivers */}
      <div className="space-y-2">
        <p className="font-mono-tech text-[10px] uppercase tracking-wider text-ink-subtle">
          Top Lag-Feature Drivers
        </p>
        {scenario.drivers.map((d) => (
          <div key={d.feature} className="grid grid-cols-12 items-center gap-2 font-mono-tech text-[11px]">
            <span className="col-span-5 text-ink-secondary truncate">{d.feature}</span>
            <div className="col-span-4 h-1.5 rounded-full bg-track overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${d.impact}%` }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full rounded-full ${scenario.flagged ? 'bg-amber' : 'bg-track-muted'}`}
              />
            </div>
            <span className={`col-span-3 text-right tabular-nums ${scenario.flagged ? 'text-amber' : 'text-ink-muted'}`}>
              {d.value}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t hairline font-mono-tech text-[10.5px] text-ink-subtle">
        <span>DataFestAfrica Datathon</span>
        <span className="text-ink-muted">2nd Runner-Up · CatBoost</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. MavunoX — Interactive Crop Yield Forecaster                             */
/* -------------------------------------------------------------------------- */

type CropKey = 'maize' | 'cassava' | 'sorghum';
type RainMode = 'optimal' | 'dry';

interface CropForecast {
  yieldTha: string;
  delta: string;
  positive: boolean;
  moisture: string;
  ndvi: string;
  harvest: string;
  curve: string;
  band: string;
  peak: { x: number; y: number };
}

const CROP_DATA: Record<CropKey, Record<RainMode, CropForecast>> = {
  maize: {
    optimal: {
      yieldTha: '4.8 t/ha',
      delta: '+18.4% vs avg',
      positive: true,
      moisture: '68%',
      ndvi: '0.78',
      harvest: 'Sep Wk 2',
      curve: 'M14 88 Q 62 72, 108 50 T 176 28 T 206 20',
      band: 'M14 82 Q 62 64, 108 42 T 176 19 T 206 12 L206 29 T176 38 Q108 59, 62 80 L14 94 Z',
      peak: { x: 206, y: 20 },
    },
    dry: {
      yieldTha: '3.4 t/ha',
      delta: '-11.2% drought risk',
      positive: false,
      moisture: '39%',
      ndvi: '0.54',
      harvest: 'Sep Wk 4',
      curve: 'M14 90 Q 62 82, 108 72 T 176 58 T 206 52',
      band: 'M14 85 Q 62 76, 108 64 T 176 48 T 206 42 L206 62 T176 68 Q108 80, 62 88 L14 96 Z',
      peak: { x: 206, y: 52 },
    },
  },
  cassava: {
    optimal: {
      yieldTha: '16.2 t/ha',
      delta: '+21.0% vs avg',
      positive: true,
      moisture: '64%',
      ndvi: '0.82',
      harvest: 'Nov Wk 1',
      curve: 'M14 90 Q 64 78, 110 56 T 176 24 T 206 16',
      band: 'M14 85 Q 64 71, 110 48 T 176 16 T 206 8 L206 25 T176 33 Q110 64, 64 85 L14 95 Z',
      peak: { x: 206, y: 16 },
    },
    dry: {
      yieldTha: '13.9 t/ha',
      delta: '+4.1% resilient',
      positive: true,
      moisture: '44%',
      ndvi: '0.67',
      harvest: 'Nov Wk 3',
      curve: 'M14 91 Q 64 81, 110 66 T 176 46 T 206 38',
      band: 'M14 86 Q 64 74, 110 58 T 176 37 T 206 29 L206 48 T176 55 Q110 74, 64 88 L14 96 Z',
      peak: { x: 206, y: 38 },
    },
  },
  sorghum: {
    optimal: {
      yieldTha: '2.9 t/ha',
      delta: '+14.6% vs avg',
      positive: true,
      moisture: '56%',
      ndvi: '0.73',
      harvest: 'Oct Wk 2',
      curve: 'M14 88 Q 60 76, 108 58 T 176 34 T 206 26',
      band: 'M14 82 Q 60 69, 108 50 T 176 25 T 206 18 L206 35 T176 43 Q108 66, 60 83 L14 94 Z',
      peak: { x: 206, y: 26 },
    },
    dry: {
      yieldTha: '2.5 t/ha',
      delta: '-2.8% stable',
      positive: false,
      moisture: '36%',
      ndvi: '0.61',
      harvest: 'Oct Wk 3',
      curve: 'M14 90 Q 60 80, 108 68 T 176 50 T 206 44',
      band: 'M14 84 Q 60 73, 108 60 T 176 41 T 206 35 L206 53 T176 59 Q108 76, 60 87 L14 95 Z',
      peak: { x: 206, y: 44 },
    },
  },
};

function MavunoXLab() {
  const [crop, setCrop] = useState<CropKey>('maize');
  const [rain, setRain] = useState<RainMode>('optimal');
  const data = CROP_DATA[crop][rain];

  return (
    <div className="space-y-4">
      {/* Crop + Rainfall Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5" role="tablist" aria-label="Crop selection">
          {(['maize', 'cassava', 'sorghum'] as const).map((key) => {
            const active = crop === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCrop(key)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber text-[#0D0D0F] font-semibold'
                    : 'border border-ink/12 bg-ground text-ink-muted hover:border-ink/28 hover:text-ink'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setRain((r) => (r === 'optimal' ? 'dry' : 'optimal'))}
          className="rounded-full border border-ink/14 bg-ground px-2.5 py-1 font-mono-tech text-[10.5px] text-ink-secondary hover:border-amber/50 hover:text-ink transition-colors cursor-pointer"
        >
          {rain === 'optimal' ? 'Rain: Optimal' : 'Rain: Dry Spell'}
        </button>
      </div>

      {/* Forecast Curve Viewport */}
      <div className="rounded-xl border hairline bg-console p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-wider text-ink-subtle">
              Predicted Yield
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono-tech text-[22px] font-semibold leading-none tabular-nums text-ink">
                {data.yieldTha}
              </span>
              <span
                className={`font-mono-tech text-[11px] ${
                  data.positive ? 'text-amber' : 'text-red-400'
                }`}
              >
                {data.delta}
              </span>
            </div>
          </div>
          <Sprout className="h-4 w-4 text-amber shrink-0" />
        </div>

        <svg viewBox="0 0 220 104" className="h-[104px] w-full text-ink" aria-hidden="true">
          {/* Baseline seasonal dashed curve */}
          <path
            d="M14 92 Q 62 82, 108 70 T 176 54 T 206 46"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeDasharray="3 4"
            strokeWidth="1.2"
          />
          {/* Shaded confidence band */}
          <motion.path
            initial={false}
            animate={{ d: data.band }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            fill="var(--theme-amber)"
            fillOpacity="0.11"
          />
          {/* Primary forecast curve */}
          <motion.path
            initial={false}
            animate={{ d: data.curve }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            fill="none"
            stroke="var(--theme-amber)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Peak marker */}
          <motion.circle
            initial={false}
            animate={{ cx: data.peak.x, cy: data.peak.y }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            r="4"
            fill="var(--theme-amber)"
          />
        </svg>

        <div className="flex justify-between font-mono-tech text-[10px] text-ink-faint">
          <span>Apr</span>
          <span>Jun</span>
          <span>Aug</span>
          <span>Oct</span>
        </div>
      </div>

      {/* Agro-Signal Readout Tiles */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Soil Moist.', val: data.moisture },
          { label: 'NDVI Index', val: data.ndvi },
          { label: 'Harvest', val: data.harvest },
        ].map((tile) => (
          <div key={tile.label} className="rounded-lg border hairline bg-ground px-2.5 py-2">
            <p className="font-mono-tech text-[9.5px] text-ink-faint">{tile.label}</p>
            <p className="mt-0.5 font-mono-tech text-[12px] font-medium text-ink tabular-nums">
              {tile.val}
            </p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t hairline font-mono-tech text-[10.5px] text-ink-subtle">
        <span>ML Regression · AgriTech</span>
        <span className="text-ink-muted">Seasonal Yield Model</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Wazobia House Price — Lagos & NG Real Estate Regression Estimator       */
/* -------------------------------------------------------------------------- */

interface AreaPricing {
  id: 'lekki' | 'yaba' | 'ikeja' | 'vi';
  label: string;
  bed2: { price: string; range: string; perSqm: string; x: number; y: number };
  bed4: { price: string; range: string; perSqm: string; x: number; y: number };
  drivers: { label: string; weight: number }[];
}

const AREAS: AreaPricing[] = [
  {
    id: 'lekki',
    label: 'Lekki Ph 1',
    bed2: { price: '₦95M', range: '₦86M – ₦104M', perSqm: '₦680k/m²', x: 118, y: 54 },
    bed4: { price: '₦210M', range: '₦192M – ₦228M', perSqm: '₦750k/m²', x: 174, y: 26 },
    drivers: [
      { label: 'Location Tier', weight: 90 },
      { label: 'Serviced Estate', weight: 74 },
      { label: 'Floor Area (m²)', weight: 68 },
    ],
  },
  {
    id: 'yaba',
    label: 'Yaba',
    bed2: { price: '₦48M', range: '₦42M – ₦54M', perSqm: '₦410k/m²', x: 64, y: 74 },
    bed4: { price: '₦105M', range: '₦94M – ₦116M', perSqm: '₦465k/m²', x: 122, y: 52 },
    drivers: [
      { label: 'Tech Corridor Proximity', weight: 86 },
      { label: 'Floor Area (m²)', weight: 72 },
      { label: 'Title & Access', weight: 61 },
    ],
  },
  {
    id: 'ikeja',
    label: 'Ikeja GRA',
    bed2: { price: '₦88M', range: '₦79M – ₦97M', perSqm: '₦620k/m²', x: 108, y: 58 },
    bed4: { price: '₦185M', range: '₦170M – ₦202M', perSqm: '₦710k/m²', x: 162, y: 31 },
    drivers: [
      { label: 'GRA Security & Grid', weight: 88 },
      { label: 'Plot & Floor Area', weight: 79 },
      { label: 'Build Finishing', weight: 66 },
    ],
  },
  {
    id: 'vi',
    label: 'VI',
    bed2: { price: '₦145M', range: '₦132M – ₦158M', perSqm: '₦980k/m²', x: 146, y: 40 },
    bed4: { price: '₦320M', range: '₦295M – ₦348M', perSqm: '₦1.12M/m²', x: 196, y: 16 },
    drivers: [
      { label: 'Prime Island Index', weight: 95 },
      { label: 'Waterfront / Amenities', weight: 82 },
      { label: 'Floor Area (m²)', weight: 74 },
    ],
  },
];

const MARKET_COMPS: [number, number][] = [
  [28, 86], [44, 80], [58, 76], [76, 68], [92, 64], [104, 60],
  [126, 50], [138, 46], [154, 38], [168, 34], [182, 24], [192, 20],
];

function WazobiaPriceLab() {
  const [area, setArea] = useState<AreaPricing>(AREAS[0]);
  const [beds, setBeds] = useState<'bed2' | 'bed4'>('bed4');
  const est = area[beds];

  return (
    <div className="space-y-4">
      {/* Neighborhood + Bedroom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Lagos neighborhood">
          {AREAS.map((item) => {
            const active = area.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setArea(item)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber text-[#0D0D0F] font-semibold'
                    : 'border border-ink/12 bg-ground text-ink-muted hover:border-ink/28 hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setBeds((b) => (b === 'bed2' ? 'bed4' : 'bed2'))}
          className="rounded-full border border-ink/14 bg-ground px-2.5 py-1 font-mono-tech text-[10.5px] text-ink-secondary hover:border-amber/50 hover:text-ink transition-colors cursor-pointer"
        >
          {beds === 'bed2' ? '2 Bed' : '4 Bed'}
        </button>
      </div>

      {/* Valuation Readout + Interactive Regression Scatter */}
      <div className="rounded-xl border hairline bg-console p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-wider text-ink-subtle">
              Estimated Valuation
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono-tech text-[22px] font-semibold leading-none tabular-nums text-ink">
                {est.price}
              </span>
              <span className="font-mono-tech text-[10.5px] text-amber tabular-nums">
                {est.perSqm}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-ink-faint">
            <MapPin className="h-3 w-3 text-amber" />
            {est.range}
          </span>
        </div>

        <svg viewBox="0 0 220 100" className="h-[96px] w-full text-ink" aria-hidden="true">
          {/* Regression trendline */}
          <line
            x1="18"
            y1="90"
            x2="206"
            y2="14"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeDasharray="3 3"
          />

          {/* Historical Lagos comps */}
          {MARKET_COMPS.map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="2.4"
              fill="currentColor"
              fillOpacity="0.32"
            />
          ))}

          {/* Active prediction crosshair + halo */}
          <motion.line
            initial={false}
            animate={{ x1: est.x, x2: est.x, y1: est.y, y2: 94 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            stroke="var(--theme-amber)"
            strokeOpacity="0.35"
            strokeDasharray="2 2"
          />
          <motion.g
            initial={false}
            animate={{ x: est.x, y: est.y }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          >
            <circle r="10" fill="var(--theme-amber)" fillOpacity="0.18" />
            <circle r="4.2" fill="var(--theme-amber)" />
          </motion.g>
        </svg>

        <div className="flex justify-between font-mono-tech text-[10px] text-ink-faint">
          <span>80 m²</span>
          <span className="text-ink-muted">Gradient Boosting Regression</span>
          <span>420 m²</span>
        </div>
      </div>

      {/* Top Pricing Drivers */}
      <div className="space-y-2">
        {area.drivers.map((d) => (
          <div key={d.label} className="grid grid-cols-12 items-center gap-2 font-mono-tech text-[11px]">
            <span className="col-span-6 text-ink-secondary truncate">{d.label}</span>
            <div className="col-span-4 h-1.5 rounded-full bg-track overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${d.weight}%` }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-amber"
              />
            </div>
            <span className="col-span-2 text-right text-ink-faint tabular-nums">{d.weight}%</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t hairline font-mono-tech text-[10.5px] text-ink-subtle">
        <span className="inline-flex items-center gap-1">
          <Activity className="h-3 w-3 text-amber" />
          NG Market Distribution
        </span>
        <span className="text-ink-muted">Lagos &amp; NG</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Dispatcher                                                                 */
/* -------------------------------------------------------------------------- */

export function ProjectPreviewLab({ project }: { project: ProjectItem }) {
  if (project.visualKind === 'neuroscan') return <NeuroScanLab />;
  if (project.visualKind === 'fraud') return <FraudDetectionLab />;
  if (project.visualKind === 'mavunox') return <MavunoXLab />;
  return <WazobiaPriceLab />;
}
