import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Brain,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Zap,
  Target,
  ArrowUpRight,
  Square,
  CheckSquare
} from 'lucide-react';

export const Recommendations = () => {
  const { selectedDatasetId, showToast } = useApp();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [completedMap, setCompletedMap] = useState({});

  useEffect(() => {
    if (selectedDatasetId) {
      loadRecs();
    }
  }, [selectedDatasetId]);

  const loadRecs = async () => {
    try {
      setLoading(true);
      const res = await api.generateRecommendations(selectedDatasetId);
      if (res.recommendations) {
        setRecommendations(res.recommendations);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleCompleted = (id) => {
    setCompletedMap(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
    showToast('Action item status updated!');
  };

  const priorityColor = (priority) => {
    if (priority === 'High') return 'var(--accent-danger)';
    if (priority === 'Medium') return 'var(--accent-warning)';
    return 'var(--accent-primary)';
  };

  return (
    <div className="fade-in" style={{ maxWidth: 920, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Actionable AI Recommendations</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
            Agent 7 synthesizes verified KPIs, margins, anomalies, and regional variance into prioritized business initiatives.
          </p>
        </div>

        <button
          className="btn btn-primary btn-sm"
          onClick={loadRecs}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} />
          <span>{loading ? 'Synthesizing...' : 'Regenerate Actions'}</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {recommendations.length > 0 ? (
          recommendations.map((r, idx) => {
            const isDone = !!completedMap[r.id || idx];
            return (
              <div
                key={r.id || idx}
                className="glass-card"
                style={{
                  padding: 20,
                  borderLeft: `4px solid ${priorityColor(r.priority)}`,
                  opacity: isDone ? 0.6 : 1,
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      className="badge"
                      style={{
                        background: `rgba(255, 255, 255, 0.05)`,
                        color: priorityColor(r.priority),
                        border: `1px solid ${priorityColor(r.priority)}`
                      }}
                    >
                      {r.priority} Priority
                    </span>
                    <span className="badge badge-info">{r.category || 'Strategic Growth'}</span>
                  </div>

                  <button
                    onClick={() => toggleCompleted(r.id || idx)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: isDone ? 'var(--accent-success)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '12px',
                      fontWeight: 600
                    }}
                  >
                    {isDone ? <CheckSquare size={16} /> : <Square size={16} />}
                    <span>{isDone ? 'Implemented' : 'Mark as Done'}</span>
                  </button>
                </div>

                <p style={{
                  fontSize: '14px',
                  lineHeight: 1.6,
                  color: 'var(--text-primary)',
                  marginBottom: 10,
                  textDecoration: isDone ? 'line-through' : 'none'
                }}>
                  {r.text}
                </p>

                {r.impact && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', color: 'var(--accent-success)' }}>
                    <ArrowUpRight size={14} />
                    <strong>Estimated Business Impact:</strong> <span>{r.impact}</span>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            No recommendations generated. Click 'Regenerate Actions' to evaluate.
          </div>
        )}
      </div>
    </div>
  );
};
