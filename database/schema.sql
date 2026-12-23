-- Complete Database Schema for AI-Powered Automated Business Insight & Predictive Analytics Generator
-- Conforms directly to Section 11 of Specification Document

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Admin', 'Manager', 'Analyst', 'Viewer')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS datasets (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    filename TEXT NOT NULL,
    upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'processed',
    column_mapping TEXT, -- JSON string mapping business fields
    row_count INTEGER DEFAULT 0,
    file_size INTEGER DEFAULT 0,
    summary TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS data_records (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    row_data TEXT, -- Full JSON row
    date TEXT,
    revenue REAL DEFAULT 0,
    sales INTEGER DEFAULT 0,
    expenses REAL DEFAULT 0,
    profit REAL DEFAULT 0,
    customer_count INTEGER DEFAULT 0,
    product TEXT,
    region TEXT,
    category TEXT,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS kpis (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    period TEXT DEFAULT 'all',
    revenue REAL DEFAULT 0,
    sales INTEGER DEFAULT 0,
    expenses REAL DEFAULT 0,
    profit REAL DEFAULT 0,
    profit_margin REAL DEFAULT 0,
    growth_pct REAL DEFAULT 0,
    customer_count INTEGER DEFAULT 0,
    aov REAL DEFAULT 0,
    conversion_rate REAL DEFAULT 0,
    target_achievement REAL DEFAULT 0,
    mom_growth REAL DEFAULT 0,
    yoy_growth REAL DEFAULT 0,
    details TEXT, -- JSON breakdown by region, product, month
    computed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS insights (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    summary_text TEXT NOT NULL,
    key_drivers TEXT, -- JSON array
    positive TEXT,    -- JSON array
    negative TEXT,    -- JSON array
    language TEXT DEFAULT 'en', -- en, gu, hi
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS recommendations (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    text TEXT NOT NULL,
    priority TEXT CHECK (priority IN ('High', 'Medium', 'Low')),
    category TEXT,
    impact TEXT,
    is_completed INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS anomalies (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    metric TEXT NOT NULL,
    date TEXT,
    expected_value REAL,
    actual_value REAL,
    severity TEXT CHECK (severity IN ('Critical', 'Warning', 'Info')),
    reason TEXT,
    detected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS forecasts (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    metric TEXT NOT NULL,
    predicted_values TEXT, -- JSON array of { period, value, lower_bound, upper_bound }
    confidence_band REAL DEFAULT 95.0,
    period TEXT,
    model_used TEXT,
    disclaimer TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    title TEXT NOT NULL,
    format TEXT CHECK (format IN ('PDF', 'Excel', 'CSV', 'JSON')),
    file_path TEXT,
    content TEXT, -- JSON content snapshot
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    scheduled INTEGER DEFAULT 0,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS alerts (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    rule TEXT NOT NULL,
    metric TEXT NOT NULL,
    condition TEXT NOT NULL, -- 'less_than', 'greater_than', 'drop_pct'
    threshold REAL NOT NULL,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Acknowledged', 'Resolved')),
    message TEXT,
    triggered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_history (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    dataset_id TEXT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    sources TEXT, -- JSON data citations
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS targets (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    metric TEXT NOT NULL,
    target_value REAL NOT NULL,
    actual_value REAL DEFAULT 0,
    period TEXT,
    start_date TEXT,
    end_date TEXT,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    action TEXT NOT NULL,
    details TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
