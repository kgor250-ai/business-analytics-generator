import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Compass,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

export const Forecasting = () => {
  const { selectedDatasetId, formatCurrency, formatNumber, showToast } = useApp();
  const [metric, setMetric] = useState('revenue');
  const [periods, setPeriods] = useState(6);
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedDatasetId) {
      loadForecast();
    }
  }, [selectedDatasetId, metric, periods]);

  const loadForecast = async () => {
    try {
      setLoading(true);
      const res = await api.generateForecast(selectedDatasetId, periods, metric);
      setForecastData(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Combine historical and projected data points for a continuous curve
  const chartData = [];
  if (forecastData) {
    (forecastData.historical || []).forEach(h => {
      chartData.push({
        period: h.period,
        historical: h.value,
        projected: null,
        lowerBound: null,
        upperBound: null
      });
    });

    if (chartData.length > 0 && forecastData.projections && forecastData.projections.length > 0) {
      // Connect transition point
      const lastHist = chartData[chartData.length - 1];
      lastHist.projected = lastHist.historical;
      lastHist.lowerBound = lastHist.historical;
      lastHist.upperBound = lastHist.historical;

      forecastData.projections.forEach(p => {
        chartData.push({
          period: p.period,
          historical: null,
          projected: p.predictedValue,
          lowerBound: p.lowerBound,
          upperBound: p.upperBound
        });
      });
    }
  }

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Predictive Time-Series Forecasting</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
            Agent 6 leverages an ensemble of Holt-Winters Exponential Smoothing and Linear Trend modeling.
          </p>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '4px 10px' }}>
            <Layers size={14} color="var(--text-muted)" />
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '12.5px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
            >
              <option value="revenue">Forecast Revenue</option>
              <option value="sales">Forecast Sales Volume</option>
              <option value="profit">Forecast Net Profit</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '4px 10px' }}>
            <Calendar size={14} color="var(--text-muted)" />
            <select
              value={periods}
              onChange={(e) => setPeriods(Number(e.target.value))}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '12.5px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
            >
              <option value={3}>3 Months Horizon</option>
              <option value={6}>6 Months Horizon</option>
              <option value={12}>12 Months Horizon</option>
            </select>
          </div>
        </div>
      </div>

      {/* Uncertainty Disclaimer Banner */}
      <div className="safety-disclaimer">
        <ShieldCheck size={18} style={{ flexShrink: 0 }} />
        <span>
          <strong>Mandatory Forecasting Disclaimer:</strong> {forecastData ? forecastData.disclaimer : 'Projections are mathematical estimates based on historical statistical patterns.'}
        </span>
      </div>

      {/* KPI Forecast Cards */}
      {forecastData && forecastData.projections && forecastData.projections.length > 0 && (
        <div className="grid-4">
          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
              Next Period Projection
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-primary)', marginBottom: 4 }}>
              {metric === 'sales' ? formatNumber(forecastData.projections[0].predictedValue) : formatCurrency(forecastData.projections[0].predictedValue)}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Target: {forecastData.projections[0].period}
            </div>
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
              Projected Growth Trajectory
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-success)', marginBottom: 4 }}>
              {forecastData.growthProjectionPct >= 0 ? '+' : ''}{forecastData.growthProjectionPct}%
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Over next {periods} months
            </div>
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
              Confidence Band
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-secondary)', marginBottom: 4 }}>
              {forecastData.confidenceBand}%
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Statistical margin of error
            </div>
          </div>

          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
              Model Specification
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
              Holt-Winters + Linear
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Double exponential trend
            </div>
          </div>
        </div>
      )}

      {/* Projection Chart */}
      <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 4 }}>
          Time-Series Projection & 95% Confidence Fan
        </h3>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: 16 }}>
          Dashed projection with shaded upper and lower confidence intervals
        </p>

        <div style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="confidenceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="period" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: '12px' }}
                formatter={(val) => [formatCurrency(val), '']}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: 10 }} />
              {/* Shaded Confidence Interval */}
              <Area dataKey="upperBound" name="Upper 95% Bound" stroke="none" fill="#06b6d4" fillOpacity={0.15} />
              <Area dataKey="lowerBound" name="Lower 95% Bound" stroke="none" fill="#06b6d4" fillOpacity={0.15} />
              {/* Historical Line */}
              <Line type="monotone" dataKey="historical" name="Historical Actuals" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} />
              {/* Forecast Projection Line */}
              <Line type="monotone" dataKey="projected" name="Projected Forecast" stroke="#06b6d4" strokeWidth={2.5} strokeDasharray="5 5" dot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
