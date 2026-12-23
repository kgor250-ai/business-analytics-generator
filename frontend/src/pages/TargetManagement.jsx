import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Target,
  Plus,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

export const TargetManagement = () => {
  const { selectedDatasetId, dashboardData, formatCurrency, formatNumber, showToast } = useApp();
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [metric, setMetric] = useState('Revenue');
  const [targetValue, setTargetValue] = useState(1500000);
  const [period, setPeriod] = useState('Annual 2025');

  useEffect(() => {
    if (selectedDatasetId) {
      loadTargets();
    }
  }, [selectedDatasetId]);

  const loadTargets = async () => {
    try {
      setLoading(true);
      const res = await api.getTargets(selectedDatasetId);
      if (res.targets) {
        setTargets(res.targets);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTarget = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.addTarget({
        datasetId: selectedDatasetId,
        metric,
        target_value: targetValue,
        period
      });
      if (res.success) {
        showToast('Business target created successfully!');
        await loadTargets();
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const actualRevenue = dashboardData && dashboardData.kpis ? dashboardData.kpis.summary.totalRevenue : 0;
  const actualProfit = dashboardData && dashboardData.kpis ? dashboardData.kpis.summary.netProfit : 0;

  return (
    <div className="fade-in" style={{ maxWidth: 940, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Target Tracking & Gap Analysis</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
          Define operational targets vs. actuals, track progress percentages, and project target attainment.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Set New Target Card */}
        <div className="glass-card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={16} color="var(--accent-primary)" />
            <span>Establish Business Target</span>
          </h3>

          <form onSubmit={handleAddTarget} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Target Metric
              </label>
              <select
                className="glass-input"
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
              >
                <option value="Revenue">Gross Revenue ($)</option>
                <option value="Profit">Net Profit ($)</option>
                <option value="Sales">Units / Transactions</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Target Goal Value
              </label>
              <input
                type="number"
                className="glass-input"
                value={targetValue}
                onChange={(e) => setTargetValue(Number(e.target.value))}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Target Period / Horizon
              </label>
              <input
                type="text"
                className="glass-input"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="e.g. FY 2025, Q4 2025"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginTop: 8 }}
              disabled={loading}
            >
              <Target size={15} />
              <span>Save Target</span>
            </button>
          </form>
        </div>

        {/* Target Progress Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {targets.length > 0 ? (
            targets.map((t, idx) => {
              const actual = t.metric === 'Profit' ? actualProfit : actualRevenue;
              const pct = Math.min(200, Math.round((actual / t.target_value) * 100));
              const remaining = Math.max(0, t.target_value - actual);
              const isAchieved = actual >= t.target_value;

              return (
                <div key={t.id || idx} className="glass-card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div>
                      <span className="badge badge-info" style={{ marginBottom: 4 }}>{t.period || 'Annual'}</span>
                      <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>{t.metric} Target</h4>
                    </div>
                    <span className={`badge ${isAchieved ? 'badge-success' : 'badge-warning'}`}>
                      {isAchieved ? 'Target Achieved' : `${pct}% Completed`}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', margin: '8px 0 4px 0' }}>
                    <span>Actual: <strong>{formatCurrency(actual)}</strong></span>
                    <span style={{ color: 'var(--text-muted)' }}>Target: {formatCurrency(t.target_value)}</span>
                  </div>

                  {/* Progress Bar */}
                  <div style={{
                    width: '100%',
                    height: 8,
                    background: 'var(--bg-surface-elevated)',
                    borderRadius: 4,
                    overflow: 'hidden',
                    margin: '8px 0 12px 0'
                  }}>
                    <div style={{
                      width: `${Math.min(100, pct)}%`,
                      height: '100%',
                      background: isAchieved ? 'var(--accent-success)' : 'var(--gradient-brand)',
                      transition: 'width 0.6s ease'
                    }} />
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {isAchieved
                      ? `Exceeded goal by ${formatCurrency(actual - t.target_value)}!`
                      : `Remaining gap: ${formatCurrency(remaining)} to target.`}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="glass-card" style={{ padding: 30, textAlign: 'center', color: 'var(--text-muted)' }}>
              No targets established for this dataset.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
