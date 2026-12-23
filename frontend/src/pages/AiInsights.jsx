import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Sparkles,
  RefreshCw,
  Globe,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Layers
} from 'lucide-react';

export const AiInsights = () => {
  const { selectedDatasetId, language, setLanguage, showToast } = useApp();
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedDatasetId) {
      loadLatestInsight();
    }
  }, [selectedDatasetId, language]);

  const loadLatestInsight = async () => {
    try {
      setLoading(true);
      const res = await api.getInsights(selectedDatasetId);
      if (res.insights && res.insights.length > 0) {
        // Find matching language or use first
        const matched = res.insights.find(i => i.language === language) || res.insights[0];
        setInsight(matched);
      } else {
        // Automatically generate if none exist
        handleGenerate();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setLoading(true);
      const res = await api.generateInsights(selectedDatasetId, language);
      setInsight(res);
      showToast(`AI Insights generated in ${language.toUpperCase()}!`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 960, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>AI Strategic Business Insights</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
            Agent 4 synthesizes verified analytics into executive summaries, key drivers, and diagnostic commentary.
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '4px 10px' }}>
            <Globe size={14} color="var(--text-muted)" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '12.5px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
            >
              <option value="en">English (EN)</option>
              <option value="gu">ગુજરાતી (GU)</option>
              <option value="hi">हिन्दी (HI)</option>
            </select>
          </div>

          <button
            className="btn btn-primary btn-sm"
            onClick={handleGenerate}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            <span>{loading ? 'Synthesizing...' : 'Regenerate Insights'}</span>
          </button>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="safety-disclaimer">
        <ShieldCheck size={18} style={{ flexShrink: 0 }} />
        <span>
          <strong>Zero-Hallucination Guarantee:</strong> The AI layer does not perform calculations. All metrics are mathematically locked to backend-verified figures and remain identical across English, Gujarati, and Hindi.
        </span>
      </div>

      {insight ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Executive Summary Card */}
          <div className="glass-card" style={{ padding: 26, borderLeft: '4px solid var(--accent-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ padding: 6, borderRadius: 8, background: 'var(--gradient-brand)', color: '#fff' }}>
                <Sparkles size={18} />
              </div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0 }}>Executive Performance Briefing</h3>
              <span className="badge badge-info" style={{ marginLeft: 'auto' }}>
                {language.toUpperCase()} Output
              </span>
            </div>
            <p style={{ fontSize: '14.5px', lineHeight: 1.7, color: 'var(--text-primary)', margin: 0 }}>
              {insight.summaryText || insight.summary_text}
            </p>
          </div>

          {/* Key Drivers */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={17} color="var(--accent-warning)" />
              <span>Key Business Drivers</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(insight.keyDrivers || insight.key_drivers || []).map((driver, idx) => (
                <div key={idx} style={{
                  padding: '12px 16px',
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 8,
                  fontSize: '13.5px',
                  color: 'var(--text-primary)'
                }}>
                  {driver}
                </div>
              ))}
            </div>
          </div>

          {/* Positive vs Negative Breakdown Grid */}
          <div className="grid-2">
            {/* Positive Highlights */}
            <div className="glass-card" style={{ padding: 22, borderTop: '3px solid var(--accent-success)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-success)' }}>
                <CheckCircle2 size={17} />
                <span>Positive Performance Highlights</span>
              </h3>

              <ul style={{ paddingLeft: 18, fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                {(insight.positiveInsights || insight.positive || []).map((pos, idx) => (
                  <li key={idx} style={{ marginBottom: 8 }}>{pos}</li>
                ))}
              </ul>
            </div>

            {/* Negative / Risk Alerts */}
            <div className="glass-card" style={{ padding: 22, borderTop: '3px solid var(--accent-danger)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-danger)' }}>
                <AlertCircle size={17} />
                <span>Risk Factors & Areas for Improvement</span>
              </h3>

              <ul style={{ paddingLeft: 18, fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                {(insight.negativeInsights || insight.negative || []).map((neg, idx) => (
                  <li key={idx} style={{ marginBottom: 8 }}>{neg}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          {loading ? 'Synthesizing AI Insights...' : 'No insights generated yet. Click Regenerate Insights.'}
        </div>
      )}
    </div>
  );
};
