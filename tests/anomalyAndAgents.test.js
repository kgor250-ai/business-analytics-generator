const assert = require('assert');
const { detectAnomalies } = require('../backend/services/anomalyDetector');
const { generateForecast } = require('../backend/services/forecaster');
const agentOrchestrator = require('../agents/agentOrchestrator');
const { calculateKPIs } = require('../backend/services/kpiEngine');

console.log('--- RUNNING ANOMALY & AGENT LAYER TESTS ---');

// Mock data with a distinct anomaly spanning 2 months
const mockRecords = [];
for (let i = 1; i <= 28; i++) {
  const d1 = `2025-01-${i < 10 ? '0' + i : i}`;
  const rev1 = i === 15 ? 50000 : 5000; // Spike on day 15
  mockRecords.push({
    date: d1,
    revenue: rev1,
    sales: 50,
    expenses: 3000,
    profit: rev1 - 3000,
    customer_count: 40,
    product: 'Cloud Plan',
    region: 'North'
  });
  const d2 = `2025-02-${i < 10 ? '0' + i : i}`;
  mockRecords.push({
    date: d2,
    revenue: 6000,
    sales: 55,
    expenses: 3200,
    profit: 2800,
    customer_count: 45,
    product: 'Cloud Plan',
    region: 'North'
  });
}

// 1. Test Anomaly Detection
const anomalies = detectAnomalies(mockRecords, 'test-dataset');
assert(anomalies.length > 0, 'Should detect at least 1 anomaly');
const day15Anomaly = anomalies.find(a => a.date === '2025-01-15');
assert(day15Anomaly !== undefined, 'Should detect the Day 15 revenue spike');
assert.strictEqual(day15Anomaly.severity, 'Critical', 'Day 15 spike should have Critical severity');
console.log('✓ Anomaly Detection verified: Detected', anomalies.length, 'anomalies, including critical spike on', day15Anomaly.date);

// 2. Test Forecasting
const kpis = calculateKPIs(mockRecords);
const forecast = generateForecast(kpis.monthlyTrends, 3, 'revenue');
assert.strictEqual(forecast.projections.length, 3, 'Should produce 3 forecast intervals');
assert(forecast.disclaimer.includes('Forecasts are mathematical projections'), 'Must include uncertainty disclaimer');
console.log('✓ Predictive Forecasting verified: Model', forecast.modelUsed, 'produced', forecast.projections.length, 'intervals with 95% confidence');

// 3. Test Multi-Language Insight Generation
(async () => {
  const enInsights = await agentOrchestrator.runInsightGenerationAgent(kpis, 'en');
  const guInsights = await agentOrchestrator.runInsightGenerationAgent(kpis, 'gu');
  const hiInsights = await agentOrchestrator.runInsightGenerationAgent(kpis, 'hi');

  assert(enInsights.summaryText.includes(`$${kpis.summary.totalRevenue.toLocaleString()}`), 'English summary must contain verified total revenue');
  assert(guInsights.summaryText.includes(`$${kpis.summary.totalRevenue.toLocaleString()}`), 'Gujarati summary must contain identical verified total revenue');
  assert(hiInsights.summaryText.includes(`$${kpis.summary.totalRevenue.toLocaleString()}`), 'Hindi summary must contain identical verified total revenue');
  console.log('✓ Multi-Language Insight Agent verified: Identical numbers preserved across English, Gujarati, and Hindi');

  // 4. Test Ask Your Data Grounding & Fallback
  const revenueAns = await agentOrchestrator.runDataQaAgent('What is the total revenue?', kpis, mockRecords);
  assert(revenueAns.answer.includes(`$${kpis.summary.totalRevenue.toLocaleString()}`), 'Chatbot answer must cite verified revenue');

  const fallbackAns = await agentOrchestrator.runDataQaAgent('What is the stock price of Bitcoin?', kpis, mockRecords);
  assert(fallbackAns.answer.includes('The available data is insufficient'), 'Chatbot must fall back gracefully on out-of-bounds questions');
  console.log('✓ Ask-Your-Data Chatbot verified: Verified grounding and fallback logic confirmed');

  console.log('\nALL ANOMALY & AGENT TESTS PASSED!\n');
})();
