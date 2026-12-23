const assert = require('assert');
const { calculateKPIs } = require('../backend/services/kpiEngine');

console.log('--- RUNNING DETERMINISTIC KPI ENGINE TESTS ---');

const mockRecords = [
  { date: '2025-01-10', revenue: 1000, sales: 10, expenses: 600, customer_count: 8, product: 'Widget A', region: 'North', category: 'Tech' },
  { date: '2025-01-20', revenue: 2000, sales: 20, expenses: 1200, customer_count: 15, product: 'Widget B', region: 'South', category: 'Tech' },
  { date: '2025-02-10', revenue: 1500, sales: 15, expenses: 900, customer_count: 12, product: 'Widget A', region: 'North', category: 'Tech' },
  { date: '2025-02-20', revenue: 2500, sales: 25, expenses: 1300, customer_count: 18, product: 'Widget C', region: 'East', category: 'Office' }
];

const kpiResult = calculateKPIs(mockRecords);

// 1. Check Total Revenue
const expectedRevenue = 1000 + 2000 + 1500 + 2500;
assert.strictEqual(kpiResult.summary.totalRevenue, expectedRevenue, `Total Revenue should be ${expectedRevenue}`);
console.log('✓ Total Revenue calculation verified:', kpiResult.summary.totalRevenue);

// 2. Check Total Expenses
const expectedExpenses = 600 + 1200 + 900 + 1300;
assert.strictEqual(kpiResult.summary.totalExpenses, expectedExpenses, `Total Expenses should be ${expectedExpenses}`);
console.log('✓ Total Expenses calculation verified:', kpiResult.summary.totalExpenses);

// 3. Check Net Profit (Revenue - Expenses)
const expectedProfit = expectedRevenue - expectedExpenses;
assert.strictEqual(kpiResult.summary.netProfit, expectedProfit, `Net Profit should be ${expectedProfit}`);
console.log('✓ Net Profit calculation verified:', kpiResult.summary.netProfit);

// 4. Check Profit Margin %
const expectedMargin = Number(((expectedProfit / expectedRevenue) * 100).toFixed(2));
assert.strictEqual(kpiResult.summary.profitMargin, expectedMargin, `Profit Margin should be ${expectedMargin}%`);
console.log('✓ Profit Margin % calculation verified:', kpiResult.summary.profitMargin);

// 5. Check Average Order Value (AOV = Revenue / Sales)
const expectedSales = 10 + 20 + 15 + 25;
const expectedAov = Number((expectedRevenue / expectedSales).toFixed(2));
assert.strictEqual(kpiResult.summary.averageOrderValue, expectedAov, `AOV should be ${expectedAov}`);
console.log('✓ Average Order Value calculation verified:', kpiResult.summary.averageOrderValue);

// 6. Check Regional Performance breakdown
assert.strictEqual(kpiResult.regionalPerformance.length, 3, 'Should have 3 distinct regions (North, South, East)');
console.log('✓ Regional Performance grouping verified:', kpiResult.regionalPerformance.map(r => `${r.region}: $${r.revenue}`).join(', '));

console.log('ALL DETERMINISTIC KPI TESTS PASSED!\n');
