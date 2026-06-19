import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Area, AreaChart
} from 'recharts';
import { Activity, Droplets, FileHeart, TrendingUp, TrendingDown, Minus, AlertCircle, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from './AuthContext';
import { API_CONFIG } from '../config';

// ============================================
// DiabSmart — Dashboard (Tableau de bord)
// Historique des analyses sanguines
// ============================================

// ——— Diagnostic label mapping ———
const DIAGNOSTIC_LABELS = {
  'D-01': 'Normal',
  'D-02': 'Pré-diabète',
  'D-03': 'Diabète de type 2',
  'D-04': 'Diabète de type 1',
};

function getDiagnosticLabel(code) {
  return DIAGNOSTIC_LABELS[code] || code || '—';
}

function getDiagnosticColor(code) {
  switch (code) {
    case 'D-01': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' };
    case 'D-02': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' };
    case 'D-03': return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' };
    case 'D-04': return { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' };
    default:     return { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400' };
  }
}

// ——— Glycémie status helper ———
function getGlycemieStatus(val) {
  if (val === null || val === undefined) return { label: '—', color: 'text-slate-400', icon: Minus };
  if (val >= 0.70 && val <= 1.10) return { label: 'Normal', color: 'text-emerald-600', icon: TrendingDown };
  if (val > 1.10 && val <= 1.26) return { label: 'Élevée', color: 'text-amber-600', icon: TrendingUp };
  if (val > 1.26) return { label: 'Très élevée', color: 'text-red-600', icon: TrendingUp };
  return { label: 'Basse', color: 'text-blue-600', icon: TrendingDown };
}

// ——— HbA1c status helper ———
function getHba1cStatus(val) {
  if (val === null || val === undefined) return { label: '—', color: 'text-slate-400', icon: Minus };
  if (val < 5.7) return { label: 'Normal', color: 'text-emerald-600', icon: TrendingDown };
  if (val >= 5.7 && val <= 6.4) return { label: 'Pré-diabète', color: 'text-amber-600', icon: TrendingUp };
  if (val > 6.4) return { label: 'Diabète', color: 'text-red-600', icon: TrendingUp };
  return { label: '—', color: 'text-slate-400', icon: Minus };
}

// ——— Custom Recharts Tooltip ———
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-md rounded-xl p-4 shadow-xl border border-medical-border/50">
      <p className="text-xs font-semibold text-medical-muted mb-2">Analyse {label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-sm text-medical-text font-medium">{entry.name} :</span>
          <span className="text-sm font-bold" style={{ color: entry.color }}>
            {entry.value !== null && entry.value !== undefined
              ? `${entry.value}${entry.name.includes('HbA1c') ? ' %' : ' g/L'}`
              : '—'}
          </span>
        </div>
      ))}
    </div>
  );
}

// ——— Skeleton loader ———
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-medical-border/50 shadow-sm animate-pulse">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-xl bg-slate-200" />
        <div className="flex-1">
          <div className="h-3 w-24 bg-slate-200 rounded mb-2" />
          <div className="h-5 w-16 bg-slate-200 rounded" />
        </div>
      </div>
      <div className="h-3 w-32 bg-slate-100 rounded" />
    </div>
  );
}

function SkeletonChart() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-medical-border/50 shadow-sm animate-pulse">
      <div className="h-5 w-48 bg-slate-200 rounded mb-6" />
      <div className="h-72 bg-slate-100 rounded-xl flex items-end gap-2 p-4">
        {[40, 65, 50, 80, 60, 75, 55, 70, 45, 85].map((h, i) => (
          <div key={i} className="flex-1 bg-slate-200 rounded-t" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

// ——— Empty state ———
function EmptyState() {
  return (
    <div className="text-center py-20 px-4 animate-fade-in-up">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-diab-100 to-emerald-100 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-diab-200/30">
        <Activity className="w-10 h-10 text-diab-500" />
      </div>
      <h3 className="font-display text-2xl font-bold text-medical-text mb-3">
        Aucun historique disponible
      </h3>
      <p className="text-medical-muted max-w-md mx-auto leading-relaxed mb-6">
        Vous n'avez pas encore d'analyses sanguines enregistrées. Commencez par télécharger
        votre premier bilan pour voir apparaître votre tableau de bord personnalisé.
      </p>
      <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-diab-50 text-diab-600 text-sm font-medium border border-diab-200">
        <FileHeart className="w-4 h-4" />
        Rendez-vous dans l'onglet « Analyse »
      </div>
    </div>
  );
}

// ——— Error state ———
function ErrorState({ message, onRetry }) {
  return (
    <div className="text-center py-20 px-4 animate-fade-in-up">
      <div className="w-20 h-20 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-red-200/30">
        <AlertCircle className="w-10 h-10 text-red-400" />
      </div>
      <h3 className="font-display text-2xl font-bold text-medical-text mb-3">
        Erreur de chargement
      </h3>
      <p className="text-medical-muted max-w-md mx-auto leading-relaxed mb-6">
        {message || 'Impossible de récupérer votre historique. Veuillez réessayer.'}
      </p>
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-gradient text-white text-sm font-medium"
      >
        <RefreshCw className="w-4 h-4" />
        Réessayer
      </button>
    </div>
  );
}


// ============================================
// MAIN DASHBOARD COMPONENT
// ============================================
export function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAllHistory, setShowAllHistory] = useState(false);

  // ——— Fetch data ———
  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(API_CONFIG.WEBHOOK_DASHBOARD, {
        email: user?.email || 'patient@exemple.com',
      });
      // The API returns an array (or may wrap it in { data: [...] })
      const records = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      setData(records);
    } catch (err) {
      console.error('[Dashboard] fetch error:', err);
      setError(err.response?.data?.message || err.message || 'Erreur réseau');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // ——— Filter data for reuse ———
  const filteredData = useMemo(() => {
    return data.filter(item => item.statut === 'termine');
  }, [data]);

  // ——— Parse & clean data for the chart ———
  const chartData = useMemo(() => {
    return filteredData.map((item, index) => {
      const glycemie = parseFloat(item.glycemie);
      const hba1c = parseFloat(item.hba1c);
      return {
        name: `#${item.id || index + 1}`,
        glycemie: isNaN(glycemie) ? null : glycemie,
        hba1c: isNaN(hba1c) ? null : hba1c,
        diagnostic: item.diagnostic,
      };
    });
  }, [filteredData]);

  // ——— Latest known values ———
  const latestGlycemie = useMemo(() => {
    for (let i = chartData.length - 1; i >= 0; i--) {
      if (chartData[i].glycemie !== null) return chartData[i].glycemie;
    }
    return null;
  }, [chartData]);

  const latestHba1c = useMemo(() => {
    for (let i = chartData.length - 1; i >= 0; i--) {
      if (chartData[i].hba1c !== null) return chartData[i].hba1c;
    }
    return null;
  }, [chartData]);

  const latestDiagnostic = useMemo(() => {
    for (let i = chartData.length - 1; i >= 0; i--) {
      if (chartData[i].diagnostic) return chartData[i].diagnostic;
    }
    return null;
  }, [chartData]);

  const glycemieStatus = getGlycemieStatus(latestGlycemie);
  const hba1cStatus = getHba1cStatus(latestHba1c);
  const diagColors = getDiagnosticColor(latestDiagnostic);

  // ——— LOADING STATE ———
  if (loading) {
    return (
      <section className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header skeleton */}
          <div className="mb-8 animate-pulse">
            <div className="h-8 w-64 bg-slate-200 rounded mb-2" />
            <div className="h-4 w-96 bg-slate-100 rounded" />
          </div>
          {/* KPI Cards skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
          {/* Chart skeleton */}
          <SkeletonChart />
        </div>
      </section>
    );
  }

  // ——— ERROR STATE ———
  if (error) {
    return (
      <section className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <ErrorState message={error} onRetry={fetchDashboard} />
        </div>
      </section>
    );
  }

  // ——— EMPTY STATE ———
  if (chartData.length === 0) {
    return (
      <section className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <EmptyState />
        </div>
      </section>
    );
  }

  // ——— MAIN RENDER ———
  return (
    <section className="py-8 px-4 animate-fade-in-up">
      <div className="max-w-6xl mx-auto">

        {/* ——— Page Header ——— */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-diab-500 to-diab-700 flex items-center justify-center shadow-lg shadow-diab-500/20">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-medical-text">
                Tableau de bord
              </h1>
            </div>
          </div>
          <p className="text-medical-muted text-sm md:text-base ml-[52px]">
            Suivi de vos analyses sanguines • {chartData.length} analyse{chartData.length > 1 ? 's' : ''} enregistrée{chartData.length > 1 ? 's' : ''}
          </p>
        </div>

        {/* ——— KPI Cards ——— */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">

          {/* Glycémie Card */}
          <div className="group relative bg-white rounded-2xl p-6 border border-medical-border/50 shadow-sm card-hover overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-diab-50 to-transparent rounded-bl-full opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-diab-400 to-diab-600 flex items-center justify-center shadow-md shadow-diab-500/20">
                    <Droplets className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-medical-muted uppercase tracking-wider">Glycémie à jeun</p>
                    <p className="text-2xl font-bold text-medical-text mt-0.5">
                      {latestGlycemie !== null ? `${latestGlycemie.toFixed(2)} g/L` : '—'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {React.createElement(glycemieStatus.icon, { className: `w-3.5 h-3.5 ${glycemieStatus.color}` })}
                <span className={`text-xs font-semibold ${glycemieStatus.color}`}>
                  {glycemieStatus.label}
                </span>
                <span className="text-xs text-medical-muted">• Réf : 0.70 – 1.10 g/L</span>
              </div>
            </div>
          </div>

          {/* HbA1c Card */}
          <div className="group relative bg-white rounded-2xl p-6 border border-medical-border/50 shadow-sm card-hover overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-50 to-transparent rounded-bl-full opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/20">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-medical-muted uppercase tracking-wider">HbA1c</p>
                    <p className="text-2xl font-bold text-medical-text mt-0.5">
                      {latestHba1c !== null ? `${latestHba1c.toFixed(1)} %` : '—'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {React.createElement(hba1cStatus.icon, { className: `w-3.5 h-3.5 ${hba1cStatus.color}` })}
                <span className={`text-xs font-semibold ${hba1cStatus.color}`}>
                  {hba1cStatus.label}
                </span>
                <span className="text-xs text-medical-muted">• Réf : &lt; 5.7 %</span>
              </div>
            </div>
          </div>

          {/* Diagnostic Card */}
          <div className="group relative bg-white rounded-2xl p-6 border border-medical-border/50 shadow-sm card-hover overflow-hidden sm:col-span-2 lg:col-span-1">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${diagColors.bg} to-transparent rounded-bl-full opacity-60 group-hover:opacity-100 transition-opacity`} />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-md ${
                    latestDiagnostic === 'D-01' ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-500/20' :
                    latestDiagnostic === 'D-02' ? 'bg-gradient-to-br from-amber-400 to-amber-600 shadow-amber-500/20' :
                    'bg-gradient-to-br from-red-400 to-red-600 shadow-red-500/20'
                  }`}>
                    <FileHeart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-medical-muted uppercase tracking-wider">Dernier diagnostic</p>
                    <p className="text-2xl font-bold text-medical-text mt-0.5">
                      {latestDiagnostic || '—'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${diagColors.dot}`} />
                <span className={`text-xs font-semibold ${diagColors.text}`}>
                  {getDiagnosticLabel(latestDiagnostic)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ——— Line Chart ——— */}
        <div className="bg-white rounded-2xl p-5 md:p-8 border border-medical-border/50 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-lg md:text-xl font-bold text-medical-text">
                Évolution des résultats
              </h2>
              <p className="text-xs text-medical-muted mt-1">
                Glycémie à jeun et HbA1c au fil de vos analyses
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-diab-500" />
                <span className="text-xs text-medical-muted font-medium">Glycémie (g/L)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-medical-muted font-medium">HbA1c (%)</span>
              </div>
            </div>
          </div>

          <div className="w-full" style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="gradGlycemie" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="gradHba1c" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="glycemie"
                  name="Glycémie"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fill="url(#gradGlycemie)"
                  dot={{ r: 4, fill: '#3B82F6', stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#3B82F6', stroke: '#fff', strokeWidth: 3 }}
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="hba1c"
                  name="HbA1c"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#gradHba1c)"
                  dot={{ r: 4, fill: '#10B981', stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#10B981', stroke: '#fff', strokeWidth: 3 }}
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* ——— Reference ranges info ——— */}
          <div className="mt-6 pt-5 border-t border-medical-border/50">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-diab-50/60 border border-diab-200/60">
                <Droplets className="w-4 h-4 text-diab-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-diab-700">Glycémie à jeun</p>
                  <p className="text-xs text-diab-600 mt-0.5">
                    Normal : 0.70 – 1.10 g/L &nbsp;•&nbsp; Pré-diabète : 1.10 – 1.26 g/L &nbsp;•&nbsp; Diabète : &gt; 1.26 g/L
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-emerald-50/60 border border-emerald-200/60">
                <TrendingUp className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-emerald-700">HbA1c (hémoglobine glyquée)</p>
                  <p className="text-xs text-emerald-600 mt-0.5">
                    Normal : &lt; 5.7 % &nbsp;•&nbsp; Pré-diabète : 5.7 – 6.4 % &nbsp;•&nbsp; Diabète : &gt; 6.5 %
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ——— Analysis History Table (compact) ——— */}
        <div className="bg-white rounded-2xl p-5 md:p-8 border border-medical-border/50 shadow-sm mt-6">
          <h2 className="font-display text-lg md:text-xl font-bold text-medical-text mb-5">
            Historique détaillé
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-medical-border/50">
                  <th className="text-left py-3 px-3 text-xs font-semibold text-medical-muted uppercase tracking-wider">Analyse</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-medical-muted uppercase tracking-wider">Glycémie</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-medical-muted uppercase tracking-wider">HbA1c</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-medical-muted uppercase tracking-wider">Diagnostic</th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-medical-muted uppercase tracking-wider">Statut</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const reversed = [...filteredData].reverse();
                  const displayed = showAllHistory ? reversed : reversed.slice(0, 5);
                  return displayed.map((item, i) => {
                    const dColors = getDiagnosticColor(item.diagnostic);
                    const glycVal = parseFloat(item.glycemie);
                    const hba1cVal = parseFloat(item.hba1c);
                    const labelIndex = filteredData.length - i;
                    return (
                      <tr key={item.id || i} className="border-b border-medical-border/30 hover:bg-medical-bg/50 transition-colors">
                        <td className="py-3 px-3 font-medium text-medical-text">#{item.id || labelIndex}</td>
                        <td className="py-3 px-3">
                          {!isNaN(glycVal) ? (
                            <span className="font-semibold text-medical-text">{glycVal.toFixed(2)} <span className="text-medical-muted font-normal">g/L</span></span>
                          ) : (
                            <span className="text-medical-muted italic text-xs">Non renseigné</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          {!isNaN(hba1cVal) ? (
                            <span className="font-semibold text-medical-text">{hba1cVal.toFixed(1)} <span className="text-medical-muted font-normal">%</span></span>
                          ) : (
                            <span className="text-medical-muted italic text-xs">Non renseigné</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${dColors.bg} ${dColors.text} ${dColors.border} border`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${dColors.dot}`} />
                            {getDiagnosticLabel(item.diagnostic)}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Terminé
                          </span>
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>

          {/* Toggle Button */}
          {filteredData.length > 5 && (
            <div className="flex justify-center mt-6 pt-4 border-t border-medical-border/30">
              <button
                onClick={() => setShowAllHistory(!showAllHistory)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-medical-border bg-white text-medical-text hover:text-diab-600 text-sm font-semibold hover:bg-diab-50/40 hover:border-diab-300 transition-all active:scale-[0.98] shadow-sm"
              >
                {showAllHistory ? (
                  <>
                    <ChevronUp className="w-4 h-4 text-diab-500" />
                    Voir moins
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 text-diab-500" />
                    Voir tout ({filteredData.length})
                  </>
                )}
              </button>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
