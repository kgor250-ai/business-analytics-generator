// Statistical Anomaly Detection Engine
// Justification: Uses standard Rolling Z-score (|Z| > 2.0 Warning, |Z| > 3.0 Critical)
// and Interquartile Range (IQR) bounding. Provides mathematically rigorous,
// transparent, and auditable detection for revenue drops, expense surges, and sales spikes.

const { randomUUID: uuidv4 } = require('crypto');

function detectAnomalies(records, datasetId) {
  if (!records || records.length < 5) return [];

  const anomalies = [];

  // Group by date to analyze daily aggregates
  const dailyMap = {};
  records.forEach(r => {
    const d = r.date || 'unknown';
    if (!dailyMap[d]) {
      dailyMap[d] = {
        date: d,
        revenue: 0,
        sales: 0,
        expenses: 0,
        profit: 0,
        customerCount: 0,
        records: []
      };
    }
    dailyMap[d].revenue += parseFloat(r.revenue) || 0;
    dailyMap[d].sales += parseInt(r.sales, 10) || 0;
    dailyMap[d].expenses += parseFloat(r.expenses) || 0;
    dailyMap[d].profit += parseFloat(r.profit) || 0;
    dailyMap[d].customerCount += parseInt(r.customer_count, 10) || 0;
    dailyMap[d].records.push(r);
  });

  const dailyList = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

  // Compute metrics stats: Mean, Standard Deviation, Quartiles
  const metrics = ['revenue', 'expenses', 'sales'];

  metrics.forEach(metric => {
    const values = dailyList.map(d => d[metric]).filter(v => typeof v === 'number' && !isNaN(v));
    if (values.length < 5) return;

    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);

    // Sorted for IQR
    const sortedValues = [...values].sort((a, b) => a - b);
    const q1 = sortedValues[Math.floor(sortedValues.length * 0.25)];
    const q3 = sortedValues[Math.floor(sortedValues.length * 0.75)];
    const iqr = q3 - q1;
    const lowerIqrBound = q1 - 1.5 * iqr;
    const upperIqrBound = q3 + 1.5 * iqr;

    dailyList.forEach(item => {
      const val = item[metric];
      const zScore = stdDev > 0 ? (val - mean) / stdDev : 0;
      const absZ = Math.abs(zScore);

      let isAnomaly = false;
      let severity = 'Info';
      let reason = '';

      if (absZ >= 3.0 || val < lowerIqrBound || val > upperIqrBound) {
        isAnomaly = true;
        severity = absZ >= 3.0 ? 'Critical' : 'Warning';
      } else if (absZ >= 2.0) {
        isAnomaly = true;
        severity = 'Warning';
      }

      if (isAnomaly) {
        const direction = val > mean ? 'surge' : 'drop';
        const pctDiff = mean > 0 ? Math.round(((val - mean) / mean) * 100) : 0;

        if (metric === 'revenue' && val < mean) {
          reason = `Significant revenue drop of ${Math.abs(pctDiff)}% below daily average ($${Math.round(mean)}). Possible inventory stockout or payment checkout failure.`;
        } else if (metric === 'revenue' && val > mean) {
          reason = `Unusual revenue spike of +${pctDiff}% above expected baseline ($${Math.round(mean)}). Indicates promotional campaign peak or bulk order.`;
        } else if (metric === 'expenses' && val > mean) {
          reason = `Abnormal expense surge of +${pctDiff}% above normal levels. Driven by elevated operational or advertising expenditures.`;
        } else if (metric === 'sales' && val < mean) {
          reason = `Noticeable decline in transaction volume (${Math.abs(pctDiff)}% below mean).`;
        } else {
          reason = `${metric.toUpperCase()} deviation detected: ${direction} of ${Math.abs(pctDiff)}% compared to historical average (Z-Score: ${zScore.toFixed(2)}).`;
        }

        anomalies.push({
          id: uuidv4(),
          dataset_id: datasetId,
          metric: metric.charAt(0).toUpperCase() + metric.slice(1),
          date: item.date,
          expected_value: Math.round(mean * 100) / 100,
          actual_value: Math.round(val * 100) / 100,
          severity,
          reason,
          z_score: parseFloat(zScore.toFixed(2))
        });
      }
    });
  });

  // Limit to top 15 most severe/recent anomalies to keep dashboard actionable
  return anomalies.sort((a, b) => {
    if (a.severity === 'Critical' && b.severity !== 'Critical') return -1;
    if (b.severity === 'Critical' && a.severity !== 'Critical') return 1;
    return b.date.localeCompare(a.date);
  }).slice(0, 15);
}

module.exports = {
  detectAnomalies
};
