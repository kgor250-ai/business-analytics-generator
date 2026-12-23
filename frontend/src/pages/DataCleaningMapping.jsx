import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const DataCleaningMapping = () => {
  const { selectedDatasetId, currentDataset, loadDashboard, showToast, setActivePage } = useApp();
  const [mapping, setMapping] = useState({
    date: 'date',
    revenue: 'revenue',
    sales: 'sales',
    expenses: 'expenses',
    profit: 'profit',
    customer_count: 'customer_count',
    product: 'product',
    region: 'region',
    category: 'category'
  });
  const [deduplicate, setDeduplicate] = useState(true);
  const [imputation, setImputation] = useState('mean');
  const [cleaning, setCleaning] = useState(false);
  const [cleanReport, setCleanReport] = useState(null);

  useEffect(() => {
    if (currentDataset && currentDataset.column_mapping) {
      try {
        const parsed = typeof currentDataset.column_mapping === 'string'
          ? JSON.parse(currentDataset.column_mapping)
          : currentDataset.column_mapping;
        setMapping(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error(e);
      }
    }
  }, [currentDataset]);

  const standardFields = [
    { key: 'date', label: 'Transaction / Record Date', required: true },
    { key: 'revenue', label: 'Revenue / Monetary Amount', required: true },
    { key: 'sales', label: 'Sales / Units / Orders Count', required: true },
    { key: 'expenses', label: 'Expenses / COGS', required: false },
    { key: 'profit', label: 'Net Profit', required: false },
    { key: 'customer_count', label: 'Customer / User Count', required: false },
    { key: 'product', label: 'Product Name / Service SKU', required: false },
    { key: 'region', label: 'Geographic Region / Territory', required: false },
    { key: 'category', label: 'Product Category / Department', required: false }
  ];

  const handleCleanAndApply = async () => {
    try {
      setCleaning(true);
      const res = await api.cleanDataset(selectedDatasetId, {
        columnMapping: mapping,
        imputation,
        deduplicate
      });

      if (res.success) {
        setCleanReport(res.cleanResult);
        await loadDashboard(selectedDatasetId);
        showToast('Data pipeline executed: verified KPIs updated!');
      } else {
        showToast(res.error || 'Cleaning pipeline failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Data Cleaning & Column Mapping Pipeline</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
          Agent 2 ensures data integrity, deduplication, and standardizes business schema before deterministic KPI computation.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Column Mapping Form */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={16} color="var(--accent-primary)" />
            <span>Field Mapping Dictionary</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {standardFields.map(f => (
              <div key={f.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', flex: 1 }}>
                  {f.label} {f.required && <span style={{ color: 'var(--accent-danger)' }}>*</span>}
                </label>
                <input
                  type="text"
                  className="glass-input"
                  value={mapping[f.key] || ''}
                  onChange={(e) => setMapping({ ...mapping, [f.key]: e.target.value })}
                  style={{ width: '160px', padding: '6px 10px', fontSize: '12.5px' }}
                  placeholder="source_col_name"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline Rules & Imputation Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 16 }}>
              Data Quality Rules
            </h3>

            {/* Deduplication toggle */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <strong style={{ fontSize: '13px' }}>Automatic Deduplication</strong>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Strip duplicate transaction rows</p>
              </div>
              <input
                type="checkbox"
                checked={deduplicate}
                onChange={(e) => setDeduplicate(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
              />
            </div>

            {/* Missing values strategy */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Missing Value Imputation Strategy
              </label>
              <select
                className="glass-input"
                value={imputation}
                onChange={(e) => setImputation(e.target.value)}
                style={{ fontSize: '13px', padding: '8px 12px' }}
              >
                <option value="mean">Impute with Mean (Average)</option>
                <option value="median">Impute with Median</option>
                <option value="drop">Drop Rows with Missing Values</option>
                <option value="forward">Forward Fill (Last Observation)</option>
              </select>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleCleanAndApply}
              disabled={cleaning}
              style={{ width: '100%', marginTop: 8 }}
            >
              <RefreshCw size={15} className={cleaning ? 'spin' : ''} />
              <span>{cleaning ? 'Executing Data Pipeline...' : 'Run Pipeline & Recalculate'}</span>
            </button>
          </div>

          {/* Clean Report Summary */}
          {cleanReport && (
            <div className="glass-card fade-in" style={{ padding: 20, borderLeft: '4px solid var(--accent-success)' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, margin: '0 0 8px 0', color: 'var(--accent-success)' }}>
                Pipeline Execution Summary
              </h4>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div>Original Rows: <strong>{cleanReport.originalRows}</strong></div>
                <div>Cleaned Rows: <strong>{cleanReport.cleanedRows}</strong></div>
                <div>Duplicates Stripped: <strong>{cleanReport.duplicatesRemoved}</strong></div>
                <div>Quality Score: <span className="badge badge-success">{cleanReport.qualityScore}%</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
