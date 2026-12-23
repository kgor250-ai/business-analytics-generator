import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp,
  BarChart3,
  Filter,
  Layers,
  MapPin,
  Package,
  Calendar
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LineChart,
  Line
} from 'recharts';

export const AnalyticsDashboard = () => {
  const { dashboardData, formatCurrency, formatNumber } = useApp();
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');

  if (!dashboardData || !dashboardData.kpis) {
    return <div style={{ padding: 40, textAlign: 'center' }}>No active analytics data loaded.</div>;
  }

  const { monthlyTrends, regionalPerformance, productPerformance, categoryPerformance } = dashboardData.kpis;

  // Filter regional & category options
  const regions = ['All', ...regionalPerformance.map(r => r.region)];
  const categories = ['All', ...categoryPerformance.map(c => c.category)];

  const filteredProducts = productPerformance.filter(p => {
    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
    return true;
  });

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Analytics Deep Dive</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
            Diagnostic and multi-dimensional performance analysis across products, categories, and territories.
          </p>
        </div>

        {/* Global Filter Toolbar */}
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '4px 10px' }}>
            <MapPin size={14} color="var(--text-muted)" />
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '12.5px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
            >
              {regions.map(r => <option key={r} value={r}>Region: {r}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '4px 10px' }}>
            <Layers size={14} color="var(--text-muted)" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '12.5px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
            >
              {categories.map(c => <option key={c} value={c}>Category: {c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Revenue vs Expenses vs Net Profit Multi-Bar */}
      <div className="glass-card" style={{ padding: 22, marginBottom: 24 }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 4 }}>Financial Performance Breakdown (Monthly)</h3>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: 16 }}>
          Direct comparison of gross revenue, operational expenses, and net profit margins
        </p>

        <div style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="period" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: '12px' }}
                formatter={(val) => [formatCurrency(val), '']}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: 10 }} />
              <Bar dataKey="revenue" name="Revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Net Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two Column Grid: Product Ranking & Regional Matrix */}
      <div className="grid-2">
        {/* Product Performance Table */}
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>Product Sales Ranking</h3>
            <span className="badge badge-info">{filteredProducts.length} Products</span>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Revenue</th>
                  <th>Profit</th>
                  <th>Margin</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.slice(0, 8).map((p) => (
                  <tr key={p.product}>
                    <td style={{ fontWeight: 600 }}>{p.product}</td>
                    <td style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{formatCurrency(p.revenue)}</td>
                    <td style={{ color: 'var(--accent-success)' }}>{formatCurrency(p.profit)}</td>
                    <td><span className="badge badge-success">{p.margin}%</span></td>
                    <td>{p.sharePct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Regional Diagnostic Matrix */}
        <div className="glass-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>Regional Diagnostic Breakdown</h3>
            <span className="badge badge-success">{regionalPerformance.length} Territories</span>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Region</th>
                  <th>Revenue</th>
                  <th>Expenses</th>
                  <th>Profit</th>
                  <th>Margin</th>
                </tr>
              </thead>
              <tbody>
                {regionalPerformance.map((r) => (
                  <tr key={r.region}>
                    <td style={{ fontWeight: 700 }}>{r.region}</td>
                    <td style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{formatCurrency(r.revenue)}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{formatCurrency(r.expenses)}</td>
                    <td style={{ color: 'var(--accent-success)', fontWeight: 600 }}>{formatCurrency(r.profit)}</td>
                    <td><span className="badge badge-info">{r.margin}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
