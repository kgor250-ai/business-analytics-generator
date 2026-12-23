const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { randomUUID: uuidv4 } = require('crypto');

const config = require('./config/config');
const db = require('./models/db');
const apiRoutes = require('./routes/api');
const { calculateKPIs } = require('./services/kpiEngine');
const { detectAnomalies } = require('./services/anomalyDetector');
const agentOrchestrator = require('../agents/agentOrchestrator');
const csvParser = require('csv-parser');

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static uploads folder
if (!fs.existsSync(config.UPLOAD_DIR)) {
  fs.mkdirSync(config.UPLOAD_DIR, { recursive: true });
}
app.use('/uploads', express.static(config.UPLOAD_DIR));

// API routes
app.use('/api', apiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'AI Business Insight & Predictive Analytics Platform',
    timestamp: new Date().toISOString()
  });
});

// Seed Initial Users & Default Dataset if database is empty
async function initializeSystem() {
  try {
    await db.getDb();

    // 1. Seed RBAC Users
    const usersCount = await db.get('SELECT COUNT(*) as count FROM users');
    if (!usersCount || usersCount.count === 0) {
      console.log('Seeding initial RBAC user accounts...');
      const adminPass = await bcrypt.hash('Admin@123', 10);
      const managerPass = await bcrypt.hash('Manager@123', 10);
      const analystPass = await bcrypt.hash('Analyst@123', 10);
      const viewerPass = await bcrypt.hash('Viewer@123', 10);

      await db.run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
        uuidv4(), 'System Administrator', 'admin@analytics.ai', adminPass, 'Admin'
      ]);
      await db.run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
        uuidv4(), 'Regional Operations Manager', 'manager@analytics.ai', managerPass, 'Manager'
      ]);
      await db.run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
        uuidv4(), 'Senior Data Analyst', 'analyst@analytics.ai', analystPass, 'Analyst'
      ]);
      await db.run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)', [
        uuidv4(), 'Executive Viewer', 'viewer@analytics.ai', viewerPass, 'Viewer'
      ]);
      console.log('RBAC users created (admin@analytics.ai / Admin@123).');
    }

    // 2. Seed Default Dataset if none exist
    const datasetsCount = await db.get('SELECT COUNT(*) as count FROM datasets');
    if (!datasetsCount || datasetsCount.count === 0) {
      console.log('Seeding default Retail Sales 2025 dataset...');
      const sampleCsvPath = path.join(__dirname, '../database/sample-data/Retail_Sales_2025.csv');
      if (fs.existsSync(sampleCsvPath)) {
        const adminUser = await db.get('SELECT id FROM users WHERE email = "admin@analytics.ai"');
        const adminId = adminUser ? adminUser.id : uuidv4();
        const datasetId = uuidv4();

        const rows = await new Promise((resolve, reject) => {
          const results = [];
          fs.createReadStream(sampleCsvPath)
            .pipe(csvParser())
            .on('data', data => results.push(data))
            .on('end', () => resolve(results))
            .on('error', err => reject(err));
        });

        const mapping = {
          date: 'date',
          revenue: 'revenue',
          sales: 'sales',
          expenses: 'expenses',
          profit: 'profit',
          customer_count: 'customer_count',
          product: 'product',
          region: 'region',
          category: 'category'
        };

        await db.run(
          'INSERT INTO datasets (id, user_id, filename, status, column_mapping, row_count, file_size) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [datasetId, adminId, 'Retail_Sales_2025.csv', 'processed', JSON.stringify(mapping), rows.length, fs.statSync(sampleCsvPath).size]
        );

        for (const r of rows) {
          const recId = uuidv4();
          const rev = parseFloat(r.revenue) || 0;
          const sale = parseInt(r.sales, 10) || 0;
          const exp = parseFloat(r.expenses) || 0;
          const prof = parseFloat(r.profit) || (rev - exp);
          const cust = parseInt(r.customer_count, 10) || 0;

          await db.run(
            `INSERT INTO data_records (id, dataset_id, row_data, date, revenue, sales, expenses, profit, customer_count, product, region, category)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [recId, datasetId, JSON.stringify(r), r.date, rev, sale, exp, prof, cust, r.product, r.region, r.category]
          );
        }

        // Calculate verified KPIs
        const records = await db.all('SELECT * FROM data_records WHERE dataset_id = ?', [datasetId]);
        const kpiResult = calculateKPIs(records);
        await db.run(
          `INSERT INTO kpis (id, dataset_id, period, revenue, sales, expenses, profit, profit_margin, growth_pct, customer_count, aov, conversion_rate, target_achievement, mom_growth, yoy_growth, details)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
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

        // Detect Anomalies
        const anomalies = detectAnomalies(records, datasetId);
        for (const a of anomalies) {
          await db.run(
            `INSERT INTO anomalies (id, dataset_id, metric, date, expected_value, actual_value, severity, reason)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [a.id, datasetId, a.metric, a.date, a.expected_value, a.actual_value, a.severity, a.reason]
          );
        }

        // Seed initial annual target
        await db.run(
          `INSERT INTO targets (id, dataset_id, metric, target_value, actual_value, period) VALUES (?, ?, ?, ?, ?, ?)`,
          [uuidv4(), datasetId, 'Revenue', 1500000, kpiResult.summary.totalRevenue, 'Annual 2025']
        );

        // Seed initial alert rule
        await db.run(
          `INSERT INTO alerts (id, dataset_id, rule, metric, condition, threshold, status, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
            datasetId,
            'High Expense Warning',
            'expense_ratio',
            'greater_than',
            75,
            'Active',
            'Operating expenses exceed 75% of revenue threshold'
          ]
        );

        // Run Insight Generation Agent for default dataset
        const insights = await agentOrchestrator.runInsightGenerationAgent(kpiResult, 'en');
        await db.run(
          `INSERT INTO insights (id, dataset_id, summary_text, key_drivers, positive, negative, language) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
            datasetId,
            insights.summaryText,
            JSON.stringify(insights.keyDrivers),
            JSON.stringify(insights.positiveInsights),
            JSON.stringify(insights.negativeInsights),
            'en'
          ]
        );

        // Run Recommendation Agent for default dataset
        const recs = await agentOrchestrator.runRecommendationAgent(kpiResult, anomalies);
        for (const r of recs) {
          await db.run(
            `INSERT INTO recommendations (id, dataset_id, text, priority, category, impact) VALUES (?, ?, ?, ?, ?, ?)`,
            [uuidv4(), datasetId, r.text, r.priority, r.category, r.impact]
          );
        }

        console.log('Default dataset seeded and analyzed successfully.');
      }
    }
  } catch (err) {
    console.error('System initialization error:', err);
  }
}

let server = null;
if (require.main === module) {
  server = app.listen(config.PORT, async () => {
    console.log(`Backend Server running on port ${config.PORT}`);
    await initializeSystem();
  });
}

module.exports = { app, server, initializeSystem };
