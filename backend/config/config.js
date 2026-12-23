const path = require('path');
require('dotenv').config();

const isVercel = Boolean(process.env.VERCEL);

module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'antigravity-secret-key-ai-bi-analytics-2025',
  SEED_DB_PATH: path.join(__dirname, '../../database/analytics.sqlite'),
  DB_PATH: isVercel ? '/tmp/analytics.sqlite' : path.join(__dirname, '../../database/analytics.sqlite'),
  SCHEMA_PATH: path.join(__dirname, '../../database/schema.sql'),
  UPLOAD_DIR: isVercel ? '/tmp/uploads' : path.join(__dirname, '../uploads'),
  AI_PROVIDER: process.env.AI_PROVIDER || 'gemini', // 'gemini' or 'openai' or 'deterministic'
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  ANALYTICS_SERVICE_URL: process.env.ANALYTICS_SERVICE_URL || 'http://127.0.0.1:5001'
};
