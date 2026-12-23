import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Database,
  Layers
} from 'lucide-react';

export const DatasetUpload = () => {
  const { loadDatasets, setSelectedDatasetId, setActivePage, showToast } = useApp();
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const uploadSelectedFile = async () => {
    if (!selectedFile) return;
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', selectedFile);

      const res = await api.uploadDataset(formData);
      if (res.success) {
        setUploadResult(res);
        await loadDatasets();
        setSelectedDatasetId(res.datasetId);
        showToast('Dataset uploaded and verified successfully!');
      } else {
        showToast(res.error || 'Upload failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const loadSampleDataset = async (sampleType) => {
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('sampleType', sampleType);

      const res = await api.uploadDataset(formData);
      if (res.success) {
        setUploadResult(res);
        await loadDatasets();
        setSelectedDatasetId(res.datasetId);
        showToast(`Loaded sample: ${res.filename}`);
      } else {
        showToast(res.error || 'Failed to load sample', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 960, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Dataset Ingestion & Upload</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
          Ingest raw CSV or Excel workbooks. Agent 1 (Data Ingestion) automatically detects headers, data types, and suggests business column mappings.
        </p>
      </div>

      {/* Upload Box */}
      <div
        className="glass-card"
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        style={{
          padding: 40,
          textAlign: 'center',
          border: `2px dashed ${dragOver ? 'var(--accent-primary)' : 'var(--border-strong)'}`,
          background: dragOver ? 'rgba(99, 102, 241, 0.05)' : 'var(--bg-surface)',
          cursor: 'pointer',
          marginBottom: 28
        }}
        onClick={() => document.getElementById('file-input').click()}
      >
        <input
          type="file"
          id="file-input"
          accept=".csv,.xlsx,.xls"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <div style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'rgba(99, 102, 241, 0.12)',
          color: 'var(--accent-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px auto'
        }}>
          <UploadCloud size={28} />
        </div>

        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: 6 }}>
          {selectedFile ? selectedFile.name : 'Choose a file or drag & drop here'}
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 16px 0' }}>
          Supports CSV (.csv), Microsoft Excel (.xlsx, .xls) up to 50MB
        </p>

        {selectedFile ? (
          <div style={{ display: 'inline-flex', gap: 10 }} onClick={(e) => e.stopPropagation()}>
            <button
              className="btn btn-primary"
              onClick={uploadSelectedFile}
              disabled={uploading}
            >
              {uploading ? 'Processing & Ingesting...' : 'Start Upload & Analysis'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedFile(null)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button className="btn btn-secondary btn-sm" style={{ pointerEvents: 'none' }}>
            Browse Computer
          </button>
        )}
      </div>

      {/* Pre-built Realistic Sample Datasets */}
      <div style={{ marginBottom: 30 }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={16} color="var(--accent-primary)" />
          <span>Or Test Instantly with Curated Sample Datasets</span>
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {/* Sample 1: Retail Sales */}
          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <FileSpreadsheet size={22} color="var(--accent-secondary)" />
              <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700 }}>Retail Sales 2025</h4>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: 14 }}>
              1,403 multi-channel transactions spanning 10 product lines, 5 geographic regions, and injected realistic demand anomalies.
            </p>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => loadSampleDataset('retail')}
              disabled={uploading}
              style={{ width: '100%' }}
            >
              Load Retail Dataset (CSV)
            </button>
          </div>

          {/* Sample 2: SaaS Metrics */}
          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <Layers size={22} color="var(--accent-purple)" />
              <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700 }}>B2B SaaS Metrics 2025</h4>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: 14 }}>
              Monthly recurring revenue (MRR), subscriber cohorts, enterprise tier conversions, and cloud operating costs.
            </p>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => loadSampleDataset('saas')}
              disabled={uploading}
              style={{ width: '100%' }}
            >
              Load SaaS Dataset (CSV)
            </button>
          </div>
        </div>
      </div>

      {/* Ingestion Results Preview if upload just finished */}
      {uploadResult && (
        <div className="glass-card fade-in" style={{ padding: 24, borderLeft: '4px solid var(--accent-success)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <CheckCircle2 size={20} color="var(--accent-success)" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Agent 1 (Data Ingestion) Report</h3>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: 16 }}>
            File <strong>{uploadResult.filename}</strong> successfully parsed ({uploadResult.rowCount.toLocaleString()} rows). Schema confidence score: <span className="badge badge-success">{uploadResult.ingestionResult.confidenceScore}</span>
          </p>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setActivePage('dashboard')}
            >
              Go to Dashboard <ArrowRight size={14} />
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActivePage('preview')}
            >
              Inspect Data Grid
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActivePage('cleaning')}
            >
              Adjust Column Mappings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
