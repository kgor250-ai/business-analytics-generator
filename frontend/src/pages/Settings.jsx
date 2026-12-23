import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Settings as SettingsIcon,
  Key,
  Cpu,
  Globe,
  DollarSign,
  Moon,
  Sun,
  ShieldCheck,
  Save,
  CheckCircle2
} from 'lucide-react';

export const Settings = () => {
  const { theme, setTheme, currency, setCurrency, language, setLanguage, showToast } = useApp();
  const [provider, setProvider] = useState('gemini');
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.updateSettings({
        provider,
        geminiKey,
        openaiKey
      });
      showToast('Settings and AI provider configuration updated!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 840, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Platform Configuration & AI Settings</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
          Manage AI model providers, secure server-side API keys, regional currencies, and interface preferences.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* AI Provider Configuration */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={17} color="var(--accent-primary)" />
            <span>AI Reasoning & Agent Configuration</span>
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: 16 }}>
            Rule 9: API keys and secrets are processed strictly server-side and never exposed to the client.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Primary AI Model Engine
              </label>
              <select
                className="glass-input"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              >
                <option value="gemini">Google Gemini 1.5 Pro / Flash</option>
                <option value="openai">OpenAI GPT-4o / GPT-4o-mini</option>
                <option value="deterministic">Integrated Deterministic NLG Engine (100% Offline / Zero-Key)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Google Gemini API Key (Optional)
              </label>
              <input
                type="password"
                placeholder="AIzaSy..."
                className="glass-input"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
              />
              <small style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: 4, display: 'block' }}>
                If left blank, the built-in deterministic NLG engine generates rich, verified insights automatically.
              </small>
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                OpenAI API Key (Optional)
              </label>
              <input
                type="password"
                placeholder="sk-proj-..."
                className="glass-input"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Regional & Currency Preferences */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Globe size={17} color="var(--accent-secondary)" />
            <span>Localization & Visual Preferences</span>
          </h3>

          <div className="grid-2" style={{ gap: 16 }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Default Financial Currency
              </label>
              <select
                className="glass-input"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="USD">USD ($) - US Dollar</option>
                <option value="INR">INR (₹) - Indian Rupee</option>
                <option value="EUR">EUR (€) - Euro</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Default AI Synthesis Language
              </label>
              <select
                className="glass-input"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English (Global Standard)</option>
                <option value="gu">ગુજરાતી (Gujarati)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ alignSelf: 'flex-start', padding: '10px 24px' }}
          disabled={saving}
        >
          <Save size={16} />
          <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
        </button>
      </form>
    </div>
  );
};
