import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Table,
  Search,
  Filter,
  Download,
  CheckCircle,
  Database,
  ArrowUpDown
} from 'lucide-react';

export const DataPreview = () => {
  const { selectedDatasetId, currentDataset, formatCurrency, formatNumber } = useApp();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  useEffect(() => {
    if (selectedDatasetId) {
      loadRecords(selectedDatasetId);
    }
  }, [selectedDatasetId]);

  const loadRecords = async (id) => {
    try {
      setLoading(true);
      const res = await api.getDataset(id);
      if (res.sampleRecords) {
        setRecords(res.sampleRecords);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = records.filter(r => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (r.product && r.product.toLowerCase().includes(term)) ||
      (r.region && r.region.toLowerCase().includes(term)) ||
      (r.category && r.category.toLowerCase().includes(term)) ||
      (r.date && r.date.toLowerCase().includes(term))
    );
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Data Grid Preview</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
            Inspecting {currentDataset ? currentDataset.filename : 'active dataset'} ({records.length} sample rows loaded)
          </p>
        </div>

        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', width: 260 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="glass-input"
              placeholder="Search product, region, date..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              style={{ paddingLeft: 34 }}
            />
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="glass-card" style={{ padding: 0 }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Region</th>
                <th>Units Sold</th>
                <th>Revenue</th>
                <th>Expenses</th>
                <th>Net Profit</th>
                <th>Customers</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length > 0 ? (
                paginated.map((row, idx) => (
                  <tr key={row.id || idx}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
                      {row.date}
                    </td>
                    <td style={{ fontWeight: 600 }}>{row.product}</td>
                    <td><span className="badge badge-info">{row.category || 'General'}</span></td>
                    <td>{row.region}</td>
                    <td>{formatNumber(row.sales)}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{formatCurrency(row.revenue)}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{formatCurrency(row.expenses)}</td>
                    <td style={{ fontWeight: 600, color: (row.profit >= 0 ? 'var(--accent-success)' : 'var(--accent-danger)') }}>
                      {formatCurrency(row.profit)}
                    </td>
                    <td>{formatNumber(row.customer_count)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
                    {loading ? 'Loading records...' : 'No matching records found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div style={{
          padding: '14px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid var(--border-subtle)',
          fontSize: '13px'
        }}>
          <span style={{ color: 'var(--text-muted)' }}>
            Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} entries
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span style={{ padding: '6px 12px', fontWeight: 700 }}>
              {currentPage} / {totalPages}
            </span>
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
