import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Database,
  Moon,
  Sun,
  Globe,
  DollarSign,
  LogOut,
  UploadCloud,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const TopBar = () => {
  const {
    datasets,
    selectedDatasetId,
    setSelectedDatasetId,
    theme,
    setTheme,
    currency,
    setCurrency,
    language,
    setLanguage,
    setActivePage,
    logoutUser,
    toast
  } = useApp();

  return (
    <header className="top-bar">
      {/* Left: Active Dataset Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Database size={17} color="var(--accent-primary)" />
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Dataset:</span>
        </div>

        {datasets.length > 0 ? (
          <select
            className="glass-input"
            value={selectedDatasetId}
            onChange={(e) => setSelectedDatasetId(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>
                {d.filename} ({d.row_count} records)
              </option>
            ))}
          </select>
        ) : (
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No datasets loaded</span>
        )}

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setActivePage('upload')}
          style={{ padding: '6px 10px', fontSize: '12px' }}
          title="Upload or load sample data"
        >
          <UploadCloud size={14} />
          <span>Upload</span>
        </button>
      </div>

      {/* Center Toast Feedback */}
      {toast && (
        <div className="fade-in" style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 14px',
          borderRadius: 8,
          fontSize: '12.5px',
          fontWeight: 600,
          background: toast.type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
          color: toast.type === 'error' ? '#f87171' : '#34d399',
          border: `1px solid ${toast.type === 'error' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`
        }}>
          {toast.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Right: Currency, Language, Theme, Logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Currency Selector */}
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '2px 8px' }}>
          <DollarSign size={14} color="var(--text-muted)" />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '12px', fontWeight: 600, outline: 'none', cursor: 'pointer', padding: '4px' }}
          >
            <option value="USD">USD ($)</option>
            <option value="INR">INR (₹)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>

        {/* Multi-Language Selector (EN, GU, HI) */}
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '2px 8px' }}>
          <Globe size={14} color="var(--text-muted)" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '12px', fontWeight: 600, outline: 'none', cursor: 'pointer', padding: '4px' }}
          >
            <option value="en">English (EN)</option>
            <option value="gu">ગુજરાતી (GU)</option>
            <option value="hi">हिन्दी (HI)</option>
          </select>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 8,
            padding: 8,
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Logout */}
        <button
          onClick={logoutUser}
          className="btn btn-secondary btn-sm"
          style={{ padding: '6px 10px', fontSize: '12px' }}
          title="Sign out of account"
        >
          <LogOut size={14} />
          <span>Exit</span>
        </button>
      </div>
    </header>
  );
};
