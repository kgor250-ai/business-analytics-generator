import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  History,
  Calendar,
  Sparkles,
  Globe,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const InsightHistory = () => {
  const { selectedDatasetId, currentDataset, setActivePage } = useApp();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedDatasetId) {
      loadHistory();
    }
  }, [selectedDatasetId]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await api.getInsights(selectedDatasetId);
      if (res.insights) {
        setHistory(res.insights);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 940, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>AI Insight History & Audit Trail</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
          Chronological versioned archive of all synthesized AI summaries and diagnostic insights for {currentDataset ? currentDataset.filename : 'active dataset'}.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {history.length > 0 ? (
          history.map((h, idx) => (
            <div key={h.id || idx} className="glass-card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ padding: 6, borderRadius: 8, background: 'var(--gradient-brand)', color: '#fff' }}>
                    <Sparkles size={16} />
                  </div>
                  <strong style={{ fontSize: '14.5px' }}>Insight Version #{history.length - idx}</strong>
                  <span className="badge badge-info">{h.language ? h.language.toUpperCase() : 'EN'}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', color: 'var(--text-muted)' }}>
                  <Calendar size={14} />
                  <span>{new Date(h.generated_at).toLocaleString()}</span>
                </div>
              </div>

              <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--text-primary)', marginBottom: 12 }}>
                {h.summary_text}
              </p>

              {h.key_drivers && h.key_drivers.length > 0 && (
                <div style={{ background: 'var(--bg-surface-elevated)', padding: '10px 14px', borderRadius: 8, fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  <strong>Key Drivers:</strong>
                  <ul style={{ paddingLeft: 18, margin: '4px 0 0 0' }}>
                    {h.key_drivers.map((kd, kIdx) => (
                      <li key={kIdx}>{kd}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            {loading ? 'Retrieving audit history...' : 'No historical insight snapshots recorded yet.'}
          </div>
        )}
      </div>
    </div>
  );
};
