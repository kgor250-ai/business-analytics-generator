import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  UploadCloud,
  Table,
  Sparkles,
  TrendingUp,
  Brain,
  MessageSquare,
  AlertTriangle,
  Compass,
  FileText,
  Bell,
  Target,
  Users,
  Settings as SettingsIcon,
  History,
  Sliders,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export const Sidebar = () => {
  const { activePage, setActivePage, sidebarCollapsed, setSidebarCollapsed, user, logoutUser } = useApp();

  const navSections = [
    {
      title: 'CORE DATA',
      items: [
        { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
        { id: 'upload', label: 'Dataset Upload', icon: UploadCloud },
        { id: 'preview', label: 'Data Preview', icon: Table },
        { id: 'cleaning', label: 'Cleaning & Mapping', icon: Sliders }
      ]
    },
    {
      title: 'ANALYTICS & ML',
      items: [
        { id: 'analytics', label: 'Analytics Dashboard', icon: TrendingUp },
        { id: 'anomalies', label: 'Anomaly Detection', icon: AlertTriangle },
        { id: 'forecasting', label: 'Forecasting (Predictive)', icon: Compass }
      ]
    },
    {
      title: 'AI AGENTS',
      items: [
        { id: 'insights', label: 'AI Insights (Multi-Lang)', icon: Sparkles },
        { id: 'chat', label: 'Ask Your Data (Chatbot)', icon: MessageSquare },
        { id: 'recommendations', label: 'AI Recommendations', icon: Brain }
      ]
    },
    {
      title: 'OPERATIONS',
      items: [
        { id: 'reports', label: 'Reports & Export', icon: FileText },
        { id: 'alerts', label: 'Alerts & Rules', icon: Bell },
        { id: 'targets', label: 'Target Tracking', icon: Target }
      ]
    },
    {
      title: 'SYSTEM',
      items: [
        { id: 'users', label: 'User Management (RBAC)', icon: Users, roles: ['Admin', 'Manager'] },
        { id: 'history', label: 'Insight History', icon: History },
        { id: 'settings', label: 'Settings & AI Keys', icon: SettingsIcon }
      ]
    }
  ];

  return (
    <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: 'var(--gradient-brand)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          boxShadow: 'var(--shadow-glow)',
          flexShrink: 0
        }}>
          <Sparkles size={20} />
        </div>
        {!sidebarCollapsed && (
          <div style={{ overflow: 'hidden' }}>
            <h1 style={{ fontSize: '15px', fontWeight: '700', letterSpacing: '-0.3px', margin: 0, whiteSpace: 'nowrap' }}>
              Insight<span style={{ color: 'var(--accent-primary)' }}>Genius</span> AI
            </h1>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Verified BI & ML</p>
          </div>
        )}
      </div>

      <div className="sidebar-nav">
        {navSections.map((sec, sIdx) => {
          const visibleItems = sec.items.filter(item => !item.roles || (user && item.roles.includes(user.role)));
          if (visibleItems.length === 0) return null;

          return (
            <div key={sIdx} style={{ marginBottom: 12 }}>
              {!sidebarCollapsed && (
                <div style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  letterSpacing: '0.8px',
                  padding: '6px 14px 4px 14px'
                }}>
                  {sec.title}
                </div>
              )}
              {visibleItems.map(item => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => setActivePage(item.id)}
                    title={sidebarCollapsed ? item.label : ''}
                    style={{ width: '100%', border: 'none', background: 'transparent' }}
                  >
                    <Icon size={18} style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)', flexShrink: 0 }} />
                    {!sidebarCollapsed && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--bg-secondary)'
      }}>
        {!sidebarCollapsed ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--accent-secondary)'
            }}>
              {user ? user.name.charAt(0) : 'U'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user ? user.name : 'Guest'}
              </div>
              <span className="badge badge-info" style={{ fontSize: '9px', padding: '1px 5px' }}>
                {user ? user.role : 'Viewer'}
              </span>
            </div>
          </div>
        ) : (
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <ShieldCheck size={18} color="var(--accent-secondary)" />
          </div>
        )}

        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 4
          }}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </aside>
  );
};
