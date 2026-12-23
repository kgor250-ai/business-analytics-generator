const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const xlsx = require('xlsx');
const csvParser = require('csv-parser');
const { randomUUID: uuidv4 } = require('crypto');

const config = require('../config/config');
const db = require('../models/db');
const { authMiddleware, rbacGuard } = require('../middleware/auth');
const { calculateKPIs } = require('../services/kpiEngine');
const { detectAnomalies } = require('../services/anomalyDetector');
const { generateForecast } = require('../services/forecaster');
const { generateReportData } = require('../services/reportGenerator');
const agentOrchestrator = require('../../agents/agentOrchestrator');

// Set up file upload storage
const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(config.UPLOAD_DIR)) {
      fs.mkdirSync(config.UPLOAD_DIR, { recursive: true });
    }
    cb(null, config.UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage: uploadStorage });

/* ----------------------------------------------------
   1. AUTHENTICATION & USERS
   ---------------------------------------------------- */
router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'Analyst' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    await db.run(
      'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [userId, name, email, hash, role]
    );

    const token = jwt.sign({ id: userId, name, email, role }, config.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: userId, name, email, role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      config.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await db.get('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   2. DATASET INGESTION, PREVIEW & CLEANING
   ---------------------------------------------------- */
router.post('/datasets/upload', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    let filePath = req.file ? req.file.path : null;
    let fileName = req.file ? req.file.originalname : 'Uploaded_Data.csv';
    let fileSize = req.file ? req.file.size : 0;

    // Handle preloaded sample dataset request
    if (req.body.sampleType) {
      const sampleType = req.body.sampleType;
      const samplePath = sampleType === 'saas'
        ? path.join(__dirname, '../../database/sample-data/SaaS_Metrics_2025.csv')
        : path.join(__dirname, '../../database/sample-data/Retail_Sales_2025.csv');

      if (fs.existsSync(samplePath)) {
        filePath = samplePath;
        fileName = sampleType === 'saas' ? 'SaaS_Metrics_2025.csv' : 'Retail_Sales_2025.csv';
        fileSize = fs.statSync(samplePath).size;
      }
    }

    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(400).json({ error: 'No file uploaded or sample specified' });
    }

    // Parse file (CSV or Excel)
    let parsedRows = [];
    let headers = [];

    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const workbook = xlsx.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      parsedRows = xlsx.utils.sheet_to_json(sheet, { defval: '' });
      if (parsedRows.length > 0) {
        headers = Object.keys(parsedRows[0]);
      }
    } else {
      // Parse CSV
      parsedRows = await new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
          .pipe(csvParser())
          .on('data', data => results.push(data))
          .on('end', () => resolve(results))
          .on('error', err => reject(err));
      });
      if (parsedRows.length > 0) {
        headers = Object.keys(parsedRows[0]);
      }
    }

    // Run Agent 1: Data Ingestion Agent
    const ingestionResult = await agentOrchestrator.runDataIngestionAgent(fileName, headers, parsedRows.slice(0, 5));

    // Save Dataset Record
    const datasetId = uuidv4();
    await db.run(
      'INSERT INTO datasets (id, user_id, filename, status, column_mapping, row_count, file_size) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        datasetId,
        req.user.id,
        fileName,
        'uploaded',
        JSON.stringify(ingestionResult.autoMappedFields),
        parsedRows.length,
        fileSize
      ]
    );

    // Save raw data records with auto-mapped fields
    const mapping = ingestionResult.autoMappedFields;
    for (const r of parsedRows) {
      const recId = uuidv4();
      const rev = parseFloat(r[mapping.revenue || 'revenue']) || 0;
      const sale = parseInt(r[mapping.sales || 'sales'], 10) || 0;
      const exp = parseFloat(r[mapping.expenses || 'expenses']) || 0;
      const prof = r[mapping.profit || 'profit'] !== undefined ? parseFloat(r[mapping.profit || 'profit']) : (rev - exp);
      const cust = parseInt(r[mapping.customer_count || 'customer_count'], 10) || 0;
      const prod = r[mapping.product || 'product'] || 'Default';
      const reg = r[mapping.region || 'region'] || 'Global';
      const cat = r[mapping.category || 'category'] || 'General';
      const d = r[mapping.date || 'date'] || new Date().toISOString().substring(0, 10);

      await db.run(
        `INSERT INTO data_records (id, dataset_id, row_data, date, revenue, sales, expenses, profit, customer_count, product, region, category)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [recId, datasetId, JSON.stringify(r), d, rev, sale, exp, prof, cust, prod, reg, cat]
      );
    }

    // Immediately trigger verified KPI calculation
    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
    const kpiResult = calculateKPIs(records);
    const kpiId = uuidv4();
    await db.run(
      `INSERT INTO kpis (id, dataset_id, period, revenue, sales, expenses, profit, profit_margin, growth_pct, customer_count, aov, conversion_rate, target_achievement, mom_growth, yoy_growth, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        kpiId,
        datasetId,
        'all',
        kpiResult.summary.totalRevenue,
        kpiResult.summary.totalSales,
        kpiResult.summary.totalExpenses,
        kpiResult.summary.netProfit,
        kpiResult.summary.profitMargin,
        kpiResult.summary.growthPct,
        kpiResult.summary.customerCount,
        kpiResult.summary.averageOrderValue,
        kpiResult.summary.conversionRate,
        kpiResult.summary.targetAchievement,
        kpiResult.summary.momGrowth,
        kpiResult.summary.yoyGrowth,
        JSON.stringify(kpiResult)
      ]
    );

    // Run Anomaly Detection and persist
    const anomalies = detectAnomalies(records, datasetId);
    for (const a of anomalies) {
      await db.run(
        `INSERT INTO anomalies (id, dataset_id, metric, date, expected_value, actual_value, severity, reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [a.id, datasetId, a.metric, a.date, a.expected_value, a.actual_value, a.severity, a.reason]
      );
    }

    res.json({
      success: true,
      datasetId,
      filename: fileName,
      rowCount: parsedRows.length,
      headers,
      ingestionResult,
      kpiSummary: kpiResult.summary
    });
  } catch (err) {
    console.error('Upload Error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/datasets', authMiddleware, async (req, res) => {
  try {
    const datasets = await db.all('SELECT * FROM datasets ORDER BY upload_date DESC');
    res.json({ datasets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/datasets/:id', authMiddleware, async (req, res) => {
  try {
    const dataset = await db.get('SELECT * FROM datasets WHERE id = ?', [req.params.id]);
    if (!dataset) return res.status(404).json({ error: 'Dataset not found' });

    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ? LIMIT 100', [req.params.id]);
    res.json({ dataset, sampleRecords: records });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/datasets/:id', authMiddleware, rbacGuard(['Admin', 'Manager']), async (req, res) => {
  try {
    await db.run('DELETE FROM datasets WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Dataset deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Column Remapping & Data Cleaning Pipeline
router.post('/datasets/:id/clean', authMiddleware, async (req, res) => {
  try {
    const { columnMapping, imputation = 'mean', deduplicate = true } = req.body;
    const dataset = await db.get('SELECT * FROM datasets WHERE id = ?', [req.params.id]);
    if (!dataset) return res.status(404).json({ error: 'Dataset not found' });

    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [req.params.id]);
    const rawRows = records.map(r => (r.row_data ? JSON.parse(r.row_data) : r));

    // Run Agent 2: Cleaning & Mapping Agent
    const cleanResult = await agentOrchestrator.runCleaningMappingAgent(rawRows, columnMapping, {
      dropEmpty: true,
      deduplicate,
      imputation
    });

    // Update dataset column mapping
    await db.run(
      'UPDATE datasets SET column_mapping = ?, row_count = ? WHERE id = ?',
      [JSON.stringify(columnMapping), cleanResult.cleanedRows, req.params.id]
    );

    // Replace data records with newly cleaned values
    await db.run('DELETE FROM data_records WHERE dataset_id = ?', [req.params.id]);
    for (const r of cleanResult.cleanedRecords) {
      const recId = uuidv4();
      const rev = parseFloat(r[columnMapping.revenue || 'revenue']) || 0;
      const sale = parseInt(r[columnMapping.sales || 'sales'], 10) || 0;
      const exp = parseFloat(r[columnMapping.expenses || 'expenses']) || 0;
      const prof = r[columnMapping.profit || 'profit'] !== undefined ? parseFloat(r[columnMapping.profit || 'profit']) : (rev - exp);
      const cust = parseInt(r[columnMapping.customer_count || 'customer_count'], 10) || 0;
      const prod = r[columnMapping.product || 'product'] || 'Standard';
      const reg = r[columnMapping.region || 'region'] || 'Global';
      const cat = r[columnMapping.category || 'category'] || 'General';
      const d = r[columnMapping.date || 'date'] || new Date().toISOString().substring(0, 10);

      await db.run(
        `INSERT INTO data_records (id, dataset_id, row_data, date, revenue, sales, expenses, profit, customer_count, product, region, category)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [recId, req.params.id, JSON.stringify(r), d, rev, sale, exp, prof, cust, prod, reg, cat]
      );
    }

    // Recompute verified KPIs
    const updatedRecords = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [req.params.id]);
    const updatedKPIs = calculateKPIs(updatedRecords);
    await db.run('DELETE FROM kpis WHERE dataset_id = ?', [req.params.id]);
    await db.run(
      `INSERT INTO kpis (id, dataset_id, period, revenue, sales, expenses, profit, profit_margin, growth_pct, customer_count, aov, conversion_rate, target_achievement, mom_growth, yoy_growth, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uuidv4(),
        req.params.id,
        'all',
        updatedKPIs.summary.totalRevenue,
        updatedKPIs.summary.totalSales,
        updatedKPIs.summary.totalExpenses,
        updatedKPIs.summary.netProfit,
        updatedKPIs.summary.profitMargin,
        updatedKPIs.summary.growthPct,
        updatedKPIs.summary.customerCount,
        updatedKPIs.summary.averageOrderValue,
        updatedKPIs.summary.conversionRate,
        updatedKPIs.summary.targetAchievement,
        updatedKPIs.summary.momGrowth,
        updatedKPIs.summary.yoyGrowth,
        JSON.stringify(updatedKPIs)
      ]
    );

    res.json({ success: true, cleanResult, updatedKPIs: updatedKPIs.summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   3. DASHBOARD & DETERMINISTIC KPIS
   ---------------------------------------------------- */
router.get('/dashboard/:datasetId', authMiddleware, async (req, res) => {
  try {
    const { datasetId } = req.params;
    const dataset = await db.get('SELECT * FROM datasets WHERE id = ?', [datasetId]);
    if (!dataset) return res.status(404).json({ error: 'Dataset not found' });

    const kpiRow = await db.get('SELECT * FROM kpis WHERE dataset_id = ? ORDER BY computed_at DESC LIMIT 1', [datasetId]);
    let kpiData = kpiRow && kpiRow.details ? JSON.parse(kpiRow.details) : null;

    if (!kpiData) {
      const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
      kpiData = calculateKPIs(records);
    }

    const anomalies = await db.all('SELECT * FROM anomalies WHERE dataset_id = ? ORDER BY detected_at DESC LIMIT 6', [datasetId]);
    const alerts = await db.all('SELECT * FROM alerts WHERE dataset_id = ? AND status = "Active"', [datasetId]);

    res.json({
      dataset,
      kpis: kpiData,
      recentAnomalies: anomalies,
      activeAlerts: alerts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/kpis/:datasetId', authMiddleware, async (req, res) => {
  try {
    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [req.params.datasetId]);
    const targets = await db.all('SELECT * FROM targets WHERE dataset_id = ?', [req.params.datasetId]);
    const kpis = calculateKPIs(records, targets);
    res.json(kpis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   4. AI INSIGHTS GENERATION (Agent 4)
   ---------------------------------------------------- */
router.post('/insights/generate', authMiddleware, async (req, res) => {
  try {
    const { datasetId, language = 'en' } = req.body;
    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
    const targets = await db.all('SELECT * FROM targets WHERE dataset_id = ?', [datasetId]);
    const kpiData = calculateKPIs(records, targets);

    // Run Agent 4: Insight Generation Agent
    const insightOutput = await agentOrchestrator.runInsightGenerationAgent(kpiData, language);

    // Persist into database
    const insightId = uuidv4();
    await db.run(
      `INSERT INTO insights (id, dataset_id, summary_text, key_drivers, positive, negative, language)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        insightId,
        datasetId,
        insightOutput.summaryText,
        JSON.stringify(insightOutput.keyDrivers),
        JSON.stringify(insightOutput.positiveInsights),
        JSON.stringify(insightOutput.negativeInsights),
        language
      ]
    );

    res.json({
      id: insightId,
      ...insightOutput
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/insights/:datasetId', authMiddleware, async (req, res) => {
  try {
    const insights = await db.all('SELECT * FROM insights WHERE dataset_id = ? ORDER BY generated_at DESC', [req.params.datasetId]);
    const parsed = insights.map(i => ({
      ...i,
      key_drivers: i.key_drivers ? JSON.parse(i.key_drivers) : [],
      positive: i.positive ? JSON.parse(i.positive) : [],
      negative: i.negative ? JSON.parse(i.negative) : []
    }));
    res.json({ insights: parsed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   5. ASK YOUR DATA CHATBOT (Agent 8)
   ---------------------------------------------------- */
router.post('/chat', authMiddleware, async (req, res) => {
  try {
    const { datasetId, question } = req.body;
    if (!question) return res.status(400).json({ error: 'Question is required' });

    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
    const kpiData = calculateKPIs(records);

    // Run Agent 8: Data Q&A Agent
    const qaResult = await agentOrchestrator.runDataQaAgent(question, kpiData, records);

    // Save Chat History
    const chatId = uuidv4();
    await db.run(
      `INSERT INTO chat_history (id, user_id, dataset_id, question, answer, sources)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [chatId, req.user.id, datasetId, question, qaResult.answer, JSON.stringify(qaResult.citations)]
    );

    res.json(qaResult);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/chat/history', authMiddleware, async (req, res) => {
  try {
    const { datasetId } = req.query;
    let sql = 'SELECT * FROM chat_history WHERE user_id = ?';
    const params = [req.user.id];
    if (datasetId) {
      sql += ' AND dataset_id = ?';
      params.push(datasetId);
    }
    sql += ' ORDER BY created_at ASC';

    const history = await db.all(sql, params);
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   6. ANOMALY DETECTION (Agent 5)
   ---------------------------------------------------- */
router.post('/anomaly/analyze', authMiddleware, async (req, res) => {
  try {
    const { datasetId } = req.body;
    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
    const anomalies = detectAnomalies(records, datasetId);

    // Clean old anomalies and insert freshly detected
    await db.run('DELETE FROM anomalies WHERE dataset_id = ?', [datasetId]);
    for (const a of anomalies) {
      await db.run(
        `INSERT INTO anomalies (id, dataset_id, metric, date, expected_value, actual_value, severity, reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [a.id, datasetId, a.metric, a.date, a.expected_value, a.actual_value, a.severity, a.reason]
      );
    }

    res.json({ anomalies, count: anomalies.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   7. FORECASTING (Agent 6)
   ---------------------------------------------------- */
router.post('/forecast/generate', authMiddleware, async (req, res) => {
  try {
    const { datasetId, periods = 6, metric = 'revenue' } = req.body;
    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
    const kpiData = calculateKPIs(records);

    const forecast = generateForecast(kpiData.monthlyTrends, periods, metric);

    // Persist forecast
    const forecastId = uuidv4();
    await db.run(
      `INSERT INTO forecasts (id, dataset_id, metric, predicted_values, confidence_band, period, model_used, disclaimer)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        forecastId,
        datasetId,
        forecast.metric,
        JSON.stringify(forecast.projections),
        forecast.confidenceBand,
        `${periods} months`,
        forecast.modelUsed,
        forecast.disclaimer
      ]
    );

    res.json(forecast);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   8. RECOMMENDATIONS (Agent 7)
   ---------------------------------------------------- */
router.post('/recommendations/generate', authMiddleware, async (req, res) => {
  try {
    const { datasetId } = req.body;
    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
    const kpiData = calculateKPIs(records);
    const anomalies = await db.all('SELECT * FROM anomalies WHERE dataset_id = ?', [datasetId]);

    const recs = await agentOrchestrator.runRecommendationAgent(kpiData, anomalies);

    // Save recommendations
    await db.run('DELETE FROM recommendations WHERE dataset_id = ?', [datasetId]);
    for (const r of recs) {
      await db.run(
        `INSERT INTO recommendations (id, dataset_id, text, priority, category, impact)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), datasetId, r.text, r.priority, r.category, r.impact]
      );
    }

    const saved = await db.all('SELECT * FROM recommendations WHERE dataset_id = ? ORDER BY priority ASC', [datasetId]);
    res.json({ recommendations: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   9. REPORTS & EMAIL AUTOMATION (Agent 9)
   ---------------------------------------------------- */
router.post('/reports/generate', authMiddleware, async (req, res) => {
  try {
    const { datasetId, format = 'PDF' } = req.body;
    const dataset = await db.get('SELECT * FROM datasets WHERE id = ?', [datasetId]);
    if (!dataset) return res.status(404).json({ error: 'Dataset not found' });

    const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
    const kpiData = calculateKPIs(records);
    const insights = await agentOrchestrator.runInsightGenerationAgent(kpiData, 'en');
    const anomalies = await db.all('SELECT * FROM anomalies WHERE dataset_id = ?', [datasetId]);
    const forecast = generateForecast(kpiData.monthlyTrends, 6, 'revenue');
    const recs = await agentOrchestrator.runRecommendationAgent(kpiData, anomalies);

    const reportData = generateReportData(dataset, kpiData, insights, anomalies, forecast, recs);

    const reportId = uuidv4();
    await db.run(
      `INSERT INTO reports (id, dataset_id, title, format, content)
       VALUES (?, ?, ?, ?, ?)`,
      [reportId, datasetId, reportData.title, format, reportData.html]
    );

    res.json({
      id: reportId,
      title: reportData.title,
      format,
      html: reportData.html,
      generatedAt: reportData.generatedAt
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/reports', authMiddleware, async (req, res) => {
  try {
    const { datasetId } = req.query;
    let sql = 'SELECT id, dataset_id, title, format, generated_at, scheduled FROM reports';
    const params = [];
    if (datasetId) {
      sql += ' WHERE dataset_id = ?';
      params.push(datasetId);
    }
    sql += ' ORDER BY generated_at DESC';
    const reports = await db.all(sql, params);
    res.json({ reports });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/reports/:id/email', authMiddleware, async (req, res) => {
  try {
    const { recipientEmail, frequency = 'instant' } = req.body;
    const report = await db.get('SELECT * FROM reports WHERE id = ?', [req.params.id]);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    // Simulated email dispatch log
    await db.run(
      `INSERT INTO audit_logs (id, user_id, action, details) VALUES (?, ?, ?, ?)`,
      [
        uuidv4(),
        req.user.id,
        'EMAIL_REPORT_DISPATCH',
        JSON.stringify({
          reportId: report.id,
          title: report.title,
          recipient: recipientEmail || req.user.email,
          frequency,
          dispatchedAt: new Date().toISOString(),
          status: 'SUCCESS'
        })
      ]
    );

    res.json({
      success: true,
      message: `Report successfully dispatched to ${recipientEmail || req.user.email} (${frequency} schedule).`,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   10. TARGET TRACKING & ALERTS (Agent 10)
   ---------------------------------------------------- */
router.get('/targets', authMiddleware, async (req, res) => {
  try {
    const { datasetId } = req.query;
    const targets = await db.all('SELECT * FROM targets WHERE dataset_id = ?', [datasetId]);
    res.json({ targets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/targets', authMiddleware, rbacGuard(['Admin', 'Manager']), async (req, res) => {
  try {
    const { datasetId, metric, target_value, period = 'Annual' } = req.body;
    const id = uuidv4();
    await db.run(
      `INSERT INTO targets (id, dataset_id, metric, target_value, period) VALUES (?, ?, ?, ?, ?)`,
      [id, datasetId, metric, parseFloat(target_value), period]
    );
    res.json({ success: true, id, metric, target_value });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/alerts', authMiddleware, async (req, res) => {
  try {
    const { datasetId } = req.query;
    const alerts = await db.all('SELECT * FROM alerts WHERE dataset_id = ? ORDER BY triggered_at DESC', [datasetId]);
    res.json({ alerts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/alerts/configure', authMiddleware, rbacGuard(['Admin', 'Manager']), async (req, res) => {
  try {
    const { datasetId, rule, metric, condition, threshold } = req.body;
    const id = uuidv4();
    await db.run(
      `INSERT INTO alerts (id, dataset_id, rule, metric, condition, threshold, status, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        datasetId,
        rule,
        metric,
        condition,
        parseFloat(threshold),
        'Active',
        `Alert configured for ${metric} ${condition} ${threshold}`
      ]
    );
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ----------------------------------------------------
   11. USER MANAGEMENT (RBAC) & SETTINGS
   ---------------------------------------------------- */
router.get('/users', authMiddleware, rbacGuard(['Admin']), async (req, res) => {
  try {
    const users = await db.all('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/settings', authMiddleware, async (req, res) => {
  try {
    const { provider, geminiKey, openaiKey } = req.body;
    agentOrchestrator.setKeys({ provider, geminiKey, openaiKey });
    res.json({ success: true, message: 'Settings updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
