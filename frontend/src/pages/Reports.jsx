import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  FileText,
  Download,
  Mail,
  Printer,
  Sparkles,
  CheckCircle2,
  Calendar,
  Layers,
  Send
} from 'lucide-react';

export const Reports = () => {
  const { selectedDatasetId, currentDataset, showToast } = useApp();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [format, setFormat] = useState('PDF');
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailFrequency, setEmailFrequency] = useState('weekly');
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    if (selectedDatasetId) {
      handleBuildReport();
    }
  }, [selectedDatasetId]);

  const handleBuildReport = async () => {
    try {
      setLoading(true);
      const res = await api.generateReport(selectedDatasetId, format);
      setReport(res);
      showToast('Comprehensive report generated successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintOrDownloadPdf = () => {
    if (!report || !report.html) return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(report.html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const handleExportCsv = () => {
    if (!report || !report.html) return;
    const blob = new Blob([report.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title || 'BI_Report'}.html`;
    a.click();
    showToast('Report downloaded as HTML/PDF document!');
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!report) return;
    try {
      setSendingEmail(true);
      const res = await api.emailReport(report.id, recipientEmail, emailFrequency);
      if (res.success) {
        showToast(res.message);
        setEmailModalOpen(false);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Automated Business Reports</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
            Agent 9 compiles Executive Summaries, Verified KPIs, Regional matrices, Anomalies, and Forecasts into exportable documents.
          </p>
        </div>

        {/* Action Toolbar */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handlePrintOrDownloadPdf}
            disabled={!report || loading}
          >
            <Printer size={15} />
            <span>Print / Save PDF</span>
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={handleExportCsv}
            disabled={!report || loading}
          >
            <Download size={15} />
            <span>Download</span>
          </button>

          <button
            className="btn btn-primary btn-sm"
            onClick={() => setEmailModalOpen(true)}
            disabled={!report || loading}
          >
            <Mail size={15} />
            <span>Email Report</span>
          </button>
        </div>
      </div>

      {/* Report Document Preview Frame */}
      {report ? (
        <div className="glass-card" style={{ padding: 0, height: 'calc(100vh - 190px)', overflow: 'hidden' }}>
          <div style={{
            padding: '10px 18px',
            background: 'var(--bg-surface-elevated)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12.5px'
          }}>
            <span style={{ fontWeight: 600 }}>{report.title}</span>
            <span style={{ color: 'var(--text-muted)' }}>Rendered via Agent 9 | Verified Deterministic Output</span>
          </div>

          <iframe
            title="Report Preview"
            srcDoc={report.html}
            style={{
              width: '100%',
              height: 'calc(100% - 42px)',
              border: 'none',
              background: '#ffffff'
            }}
          />
        </div>
      ) : (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          {loading ? 'Compiling business report...' : 'No report available.'}
        </div>
      )}

      {/* Email Dispatch Modal */}
      {emailModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100
        }}>
          <div className="glass-card fade-in" style={{ width: 440, padding: 26 }}>
            <h3 style={{ fontSize: '17px', fontWeight: 800, margin: '0 0 10px 0' }}>Schedule / Dispatch Report</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 20 }}>
              Feature N: Automated scheduled report delivery to authorized business stakeholders.
            </p>

            <form onSubmit={handleSendEmail} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  Recipient Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="executive@company.com"
                  className="glass-input"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  Delivery Frequency
                </label>
                <select
                  className="glass-input"
                  value={emailFrequency}
                  onChange={(e) => setEmailFrequency(e.target.value)}
                >
                  <option value="instant">Instant One-Time Dispatch</option>
                  <option value="daily">Daily Morning Digest</option>
                  <option value="weekly">Weekly Executive Summary</option>
                  <option value="monthly">Monthly Financial Close</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEmailModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={sendingEmail}
                >
                  <Send size={14} />
                  <span>{sendingEmail ? 'Dispatching...' : 'Dispatch Report'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
