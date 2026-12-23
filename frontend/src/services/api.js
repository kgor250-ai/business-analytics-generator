const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

function getHeaders() {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // Auth
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  async register(name, email, password, role) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
    return res.json();
  },

  // Datasets
  async getDatasets() {
    const res = await fetch(`${API_BASE}/datasets`, { headers: getHeaders() });
    return res.json();
  },

  async getDataset(id) {
    const res = await fetch(`${API_BASE}/datasets/${id}`, { headers: getHeaders() });
    return res.json();
  },

  async uploadDataset(formData) {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}/datasets/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData
    });
    return res.json();
  },

  async cleanDataset(id, payload) {
    const res = await fetch(`${API_BASE}/datasets/${id}/clean`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  async deleteDataset(id) {
    const res = await fetch(`${API_BASE}/datasets/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Dashboard & KPIs
  async getDashboard(datasetId) {
    const res = await fetch(`${API_BASE}/dashboard/${datasetId}`, { headers: getHeaders() });
    return res.json();
  },

  async getKPIs(datasetId) {
    const res = await fetch(`${API_BASE}/kpis/${datasetId}`, { headers: getHeaders() });
    return res.json();
  },

  // AI Insights
  async generateInsights(datasetId, language = 'en') {
    const res = await fetch(`${API_BASE}/insights/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ datasetId, language })
    });
    return res.json();
  },

  async getInsights(datasetId) {
    const res = await fetch(`${API_BASE}/insights/${datasetId}`, { headers: getHeaders() });
    return res.json();
  },

  // Chat "Ask Your Data"
  async sendChatMessage(datasetId, question) {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ datasetId, question })
    });
    return res.json();
  },

  async getChatHistory(datasetId) {
    const res = await fetch(`${API_BASE}/chat/history?datasetId=${datasetId}`, { headers: getHeaders() });
    return res.json();
  },

  // Anomaly
  async analyzeAnomalies(datasetId) {
    const res = await fetch(`${API_BASE}/anomaly/analyze`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ datasetId })
    });
    return res.json();
  },

  // Forecast
  async generateForecast(datasetId, periods = 6, metric = 'revenue') {
    const res = await fetch(`${API_BASE}/forecast/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ datasetId, periods, metric })
    });
    return res.json();
  },

  // Recommendations
  async generateRecommendations(datasetId) {
    const res = await fetch(`${API_BASE}/recommendations/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ datasetId })
    });
    return res.json();
  },

  // Reports
  async generateReport(datasetId, format = 'PDF') {
    const res = await fetch(`${API_BASE}/reports/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ datasetId, format })
    });
    return res.json();
  },

  async getReports(datasetId) {
    const res = await fetch(`${API_BASE}/reports?datasetId=${datasetId}`, { headers: getHeaders() });
    return res.json();
  },

  async emailReport(reportId, recipientEmail, frequency) {
    const res = await fetch(`${API_BASE}/reports/${reportId}/email`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ recipientEmail, frequency })
    });
    return res.json();
  },

  // Targets & Alerts
  async getTargets(datasetId) {
    const res = await fetch(`${API_BASE}/targets?datasetId=${datasetId}`, { headers: getHeaders() });
    return res.json();
  },

  async addTarget(payload) {
    const res = await fetch(`${API_BASE}/targets`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  async getAlerts(datasetId) {
    const res = await fetch(`${API_BASE}/alerts?datasetId=${datasetId}`, { headers: getHeaders() });
    return res.json();
  },

  async configureAlert(payload) {
    const res = await fetch(`${API_BASE}/alerts/configure`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  },

  // Users & Settings
  async getUsers() {
    const res = await fetch(`${API_BASE}/users`, { headers: getHeaders() });
    return res.json();
  },

  async updateSettings(payload) {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.json();
  }
};
