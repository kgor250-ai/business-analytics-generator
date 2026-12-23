import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  CheckCircle,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
  Info
} from 'lucide-react';

export const AnomalyDetection = () => {
  const { selectedDatasetId, formatCurrency, formatNumber, showToast } = useApp();
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [severityFilter, setSeverityFilter] = useState('All');

  useEffect(() => {
    if (selectedDatasetId) {
      loadAnomalies();
    }
  }, [selectedDatasetId]);

  const loadAnomalies = async () => {
    try {
      setLoading(true);
      const res = await api.analyzeAnomalies(selectedDatasetId);
      if (res.anomalies) {
        setAnomalies(res.anomalies);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const filtered = anomalies.filter(a => {
    if (severityFilter === 'All') return true;
    return a.severity === severityFilter;
  });

  const criticalCount = anomalies.filter(a => a.severity === 'Critical').length;
  const warningCount = anomalies.filter(a => a.severity === 'Warning').length;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Statistical Anomaly Detection</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
            Agent 5 flags sudden revenue drops, expense spikes, and inventory shocks using statistical Z-Score and IQR bounds.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <select
            className="glass-input"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '12.5px' }}
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical Only ({criticalCount})</option>
            <option value="Warning">Warning Only ({warningCount})</option>
          </select>

          <button
            className="btn btn-primary btn-sm"
            onClick={loadAnomalies}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            <span>{loading ? 'Scanning...' : 'Re-scan Anomalies'}</span>
          </button>
        </div>
      </div>

      {/* Statistical Methodology Justification */}
      <div className="safety-disclaimer">
        <ShieldCheck size={18} style={{ flexShrink: 0 }} />
        <span>
          <strong>Methodology Justification:</strong> Detection applies Rolling Z-Score analysis (|Z| &gt; 2.0 Warning, |Z| &gt; 3.0 Critical) cross-verified against Interquartile Range (IQR = Q3 - Q1) outer fences. Ensures mathematically explainable outlier detection without black-box distortion.
        </span>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="glass-card" style={{ padding: 18 }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Total Outliers Detected
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0' }}>
            {anomalies.length}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Analyzed across full history</div>
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Critical Severity
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-danger)', margin: '4px 0' }}>
            {criticalCount}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Immediate review recommended</div>
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Warning Level
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-warning)', margin: '4px 0' }}>
            {warningCount}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Moderate deviation from baseline</div>
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Algorithm Integrity
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-success)', margin: '4px 0' }}>
            100%
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Deterministic statistical rules</div>
        </div>
      </div>

      {/* Anomalies List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length > 0 ? (
          filtered.map((a, idx) => (
            <div
              key={a.id || idx}
              className="glass-card"
              style={{
                padding: 18,
                borderLeft: `4px solid ${a.severity === 'Critical' ? 'var(--accent-danger)' : 'var(--accent-warning)'}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={`badge ${a.severity === 'Critical' ? 'badge-critical' : 'badge-warning'}`}>
                    {a.severity}
                  </span>
                  <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700 }}>
                    {a.metric} Outlier Event
                  </h4>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {a.date}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '13px' }}>
                  <span>Actual: <strong style={{ color: 'var(--text-primary)' }}>{formatCurrency(a.actual_value)}</strong></span>
                  <span style={{ color: 'var(--text-muted)' }}>Expected: {formatCurrency(a.expected_value)}</span>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {a.reason}
              </p>
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            No anomalies found for the selected filter.
          </div>
        )}
      </div>
    </div>
  );
};
