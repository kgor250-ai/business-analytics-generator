import React from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Package,
  MapPin
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const MainDashboard = () => {
  const { dashboardData, formatCurrency, formatNumber, setActivePage } = useApp();

  if (!dashboardData || !dashboardData.kpis) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>No active dataset loaded. Please upload a dataset or select one from the top bar.</p>
      </div>
    );
  }

  const { summary, comparison, monthlyTrends, regionalPerformance, productPerformance } = dashboardData.kpis;
  const recentAnomalies = dashboardData.recentAnomalies || [];
  const activeAlerts = dashboardData.activeAlerts || [];

  const pieColors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  return (
    <div className="fade-in">
      {/* Safety Notice Banner */}
      <div className="safety-disclaimer">
        <ShieldCheck size={18} style={{ flexShrink: 0 }} />
        <span>
          <strong>Deterministic Verification Active:</strong> Mathematical KPIs calculated by the trusted backend engine. AI Agents interpret and explain verified data without altering values.
        </span>
      </div>

      {/* Active Alerts Banner if any */}
      {activeAlerts.length > 0 && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 8,
          padding: '10px 16px',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#f87171',
          fontSize: '13px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={17} />
            <span><strong>{activeAlerts.length} Active System Alert(s):</strong> {activeAlerts[0].message}</span>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setActivePage('alerts')}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            Review Alerts
          </button>
        </div>
      )}

      {/* Hero KPI Cards */}
      <div className="grid-4">
        {/* Total Revenue */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Revenue
            </span>
            <div style={{ padding: 6, borderRadius: 8, background: 'rgba(99, 102, 241, 0.12)', color: 'var(--accent-primary)' }}>
              <DollarSign size={17} />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
            {formatCurrency(summary.totalRevenue)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px' }}>
            <span className={`badge ${comparison.revenueChangePct >= 0 ? 'badge-success' : 'badge-critical'}`}>
              {comparison.revenueChangePct >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {comparison.revenueChangePct >= 0 ? '+' : ''}{comparison.revenueChangePct}%
            </span>
            <span style={{ color: 'var(--text-muted)' }}>vs prior period</span>
          </div>
        </div>

        {/* Net Profit & Margin */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Net Profit
            </span>
            <div style={{ padding: 6, borderRadius: 8, background: 'rgba(16, 185, 129, 0.12)', color: 'var(--accent-success)' }}>
              <TrendingUp size={17} />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
            {formatCurrency(summary.netProfit)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px' }}>
            <span className="badge badge-success">
              {summary.profitMargin}% Margin
            </span>
            <span style={{ color: 'var(--text-muted)' }}>Expenses: {formatCurrency(summary.totalExpenses)}</span>
          </div>
        </div>

        {/* Total Sales / Orders */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Transaction Volume
            </span>
            <div style={{ padding: 6, borderRadius: 8, background: 'rgba(6, 182, 212, 0.12)', color: 'var(--accent-secondary)' }}>
              <ShoppingCart size={17} />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
            {formatNumber(summary.totalSales)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px' }}>
            <span className={`badge ${comparison.salesChangePct >= 0 ? 'badge-success' : 'badge-critical'}`}>
              {comparison.salesChangePct >= 0 ? '+' : ''}{comparison.salesChangePct}%
            </span>
            <span style={{ color: 'var(--text-muted)' }}>orders executed</span>
          </div>
        </div>

        {/* Average Order Value (AOV) & Customers */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Avg Order Value (AOV)
            </span>
            <div style={{ padding: 6, borderRadius: 8, background: 'rgba(245, 158, 11, 0.12)', color: 'var(--accent-warning)' }}>
              <Percent size={17} />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
            {formatCurrency(summary.averageOrderValue)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px' }}>
            <span className="badge badge-info">
              {formatNumber(summary.customerCount)} Customers
            </span>
            <span style={{ color: 'var(--text-muted)' }}>unique accounts</span>
          </div>
        </div>
      </div>

      {/* Main Charts: Revenue/Profit Trend & Regional Share */}
      <div className="grid-2">
        {/* Monthly Revenue & Profit Trend */}
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>Revenue & Profit Trajectory</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Historical performance timeline</p>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActivePage('analytics')}
            >
              Deep Dive
            </button>
          </div>

          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrends}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="period" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: '12px' }}
                  formatter={(val) => [formatCurrency(val), '']}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#revGrad)" />
                <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#profGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Distribution */}
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>Regional Market Share</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Revenue distribution across territories</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', color: 'var(--accent-secondary)' }}>
              <MapPin size={14} />
              <span>{regionalPerformance.length} Regions</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', height: 260 }}>
            <div style={{ width: '50%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={regionalPerformance}
                    dataKey="revenue"
                    nameKey="region"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {regionalPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: '12px' }}
                    formatter={(val) => [formatCurrency(val), 'Revenue']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div style={{ width: '50%', paddingLeft: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {regionalPerformance.slice(0, 5).map((r, idx) => (
                <div key={r.region} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: pieColors[idx % pieColors.length] }} />
                    <span style={{ fontWeight: 600 }}>{r.region}</span>
                  </div>
                  <span style={{ color: 'var(--text-muted)' }}>{r.sharePct}% ({formatCurrency(r.revenue)})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: AI Insights Preview & Recent Anomalies */}
      <div className="grid-2">
        {/* AI Insight Highlight Card */}
        <div className="glass-card" style={{ padding: 22, borderLeft: '4px solid var(--accent-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ padding: 6, borderRadius: 8, background: 'var(--gradient-brand)', color: '#fff' }}>
                <Sparkles size={16} />
              </div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>Executive AI Insight</h3>
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setActivePage('insights')}
            >
              Full Briefing <ChevronRight size={14} />
            </button>
          </div>

          <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Total revenue achieved <strong>{formatCurrency(summary.totalRevenue)}</strong> at a healthy <strong>{summary.profitMargin}%</strong> profit margin. Top performing territory <strong>{regionalPerformance[0] ? regionalPerformance[0].region : 'Global'}</strong> led momentum contributing <strong>{regionalPerformance[0] ? regionalPerformance[0].sharePct : 0}%</strong> of total sales volume.
          </p>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActivePage('chat')}
            >
              Query Data with AI Chat
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActivePage('recommendations')}
            >
              View Actions ({summary.profitMargin < 25 ? 'High Priority' : 'Growth'})
            </button>
          </div>
        </div>

        {/* Recent Anomalies Feed */}
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ padding: 6, borderRadius: 8, background: 'rgba(239, 68, 68, 0.12)', color: 'var(--accent-danger)' }}>
                <AlertTriangle size={16} />
              </div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>Detected Anomaly Alerts</h3>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActivePage('anomalies')}
            >
              All Anomalies
            </button>
          </div>

          {recentAnomalies.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentAnomalies.slice(0, 3).map((a) => (
                <div key={a.id || a.date} style={{
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span className={`badge ${a.severity === 'Critical' ? 'badge-critical' : 'badge-warning'}`}>
                        {a.severity}
                      </span>
                      <strong style={{ fontSize: '13px' }}>{a.metric} Deviation</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{a.date}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Actual: {formatCurrency(a.actual_value)} (Expected: {formatCurrency(a.expected_value)})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              No critical statistical outliers detected in current dataset.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
