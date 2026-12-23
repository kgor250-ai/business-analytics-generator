import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Bell,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  ShieldCheck,
  Radio
} from 'lucide-react';

export const Alerts = () => {
  const { selectedDatasetId, showToast, user } = useApp();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ruleName, setRuleName] = useState('');
  const [metric, setMetric] = useState('profit_margin');
  const [condition, setCondition] = useState('less_than');
  const [threshold, setThreshold] = useState(25);

  useEffect(() => {
    if (selectedDatasetId) {
      loadAlerts();
    }
  }, [selectedDatasetId]);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const res = await api.getAlerts(selectedDatasetId);
      if (res.alerts) {
        setAlerts(res.alerts);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfigureAlert = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.configureAlert({
        datasetId: selectedDatasetId,
        rule: ruleName || `${metric.replace('_', ' ')} ${condition} ${threshold}`,
        metric,
        condition,
        threshold
      });
      if (res.success) {
        showToast('Alert rule configured and activated!');
        setRuleName('');
        await loadAlerts();
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 940, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Real-Time KPI Alerts & Threshold Rules</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
          Agent 10 continuously monitors verified KPIs against user-defined threshold limits and triggers notifications.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Configure Rule Card */}
        <div className="glass-card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={16} color="var(--accent-primary)" />
            <span>Configure Alert Rule</span>
          </h3>

          <form onSubmit={handleConfigureAlert} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Rule Name / Description
              </label>
              <input
                type="text"
                placeholder="e.g. Critical Margin Warning"
                className="glass-input"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
              />
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Target Metric
              </label>
              <select
                className="glass-input"
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
              >
                <option value="profit_margin">Profit Margin (%)</option>
                <option value="revenue_drop">Revenue Growth Drop (%)</option>
                <option value="expense_ratio">Expense to Revenue Ratio (%)</option>
                <option value="critical_anomaly">Critical Anomaly Count</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Condition
                </label>
                <select
                  className="glass-input"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                >
                  <option value="less_than">Falls Below (&lt;)</option>
                  <option value="greater_than">Exceeds (&gt;)</option>
                </select>
              </div>

              <div style={{ width: 120 }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Threshold
                </label>
                <input
                  type="number"
                  className="glass-input"
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginTop: 8 }}
              disabled={loading}
            >
              <Plus size={15} />
              <span>Add Alert Rule</span>
            </button>
          </form>
        </div>

        {/* Triggered Alerts Feed */}
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={16} color="var(--accent-warning)" />
              <span>Active Rule Triggers</span>
            </h3>
            <span className="badge badge-warning">{alerts.length} Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {alerts.length > 0 ? (
              alerts.map((a, idx) => (
                <div
                  key={a.id || idx}
                  style={{
                    padding: '12px 14px',
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 8
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ fontSize: '13.5px' }}>{a.rule}</strong>
                    <span className="badge badge-critical">{a.status}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    {a.message} (Threshold: {a.threshold})
                  </p>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 4 }}>
                    Triggered: {new Date(a.triggered_at).toLocaleString()}
                  </div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>
                No active threshold alerts triggered.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
