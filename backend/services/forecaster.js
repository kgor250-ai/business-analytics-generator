// Predictive Analytics & Time-Series Forecasting Engine
// Models: Linear Trend Regression + Double Exponential Smoothing (Holt-Winters approximation)
// Produces future projections with 95% confidence intervals and safety disclaimers.

function generateForecast(monthlyTrends, periodsAhead = 6, metric = 'revenue') {
  const disclaimer = 'Forecasts are mathematical projections based on historical data patterns and should be used as guidance alongside strategic human judgment. Market dynamics and external events may cause variance.';

  if (!monthlyTrends || monthlyTrends.length < 2) {
    return {
      metric,
      modelUsed: 'Insufficient Data Fallback',
      confidenceBand: 95,
      disclaimer,
      historical: [],
      projections: []
    };
  }

  // Extract historical sequence
  const historical = monthlyTrends.map((m, idx) => ({
    period: m.period,
    actual: m[metric] || 0,
    index: idx
  }));

  const n = historical.length;
  const yValues = historical.map(h => h.actual);

  // 1. Linear Regression Trend (y = slope * x + intercept)
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += yValues[i];
    sumXY += i * yValues[i];
    sumXX += i * i;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX || 1);
  const intercept = (sumY - slope * sumX) / n;

  // Compute Standard Error of Estimate
  let residualSumSquares = 0;
  for (let i = 0; i < n; i++) {
    const fitted = slope * i + intercept;
    residualSumSquares += Math.pow(yValues[i] - fitted, 2);
  }
  const stdError = Math.sqrt(residualSumSquares / Math.max(1, n - 2));

  // 2. Exponential Smoothing (Holt-Winters trend estimation)
  const alpha = 0.4;
  const beta = 0.3;
  let level = yValues[0];
  let trend = yValues.length > 1 ? yValues[1] - yValues[0] : 0;

  for (let i = 1; i < n; i++) {
    const prevLevel = level;
    level = alpha * yValues[i] + (1 - alpha) * (level + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;
  }

  // Generate Future Projections
  const lastPeriodStr = historical[n - 1].period;
  let lastYear = 2025;
  let lastMonth = 12;
  const parts = lastPeriodStr.split('-');
  if (parts.length >= 2) {
    lastYear = parseInt(parts[0], 10);
    lastMonth = parseInt(parts[1], 10);
  }

  const projections = [];
  const tCritical = 1.96; // ~95% confidence interval multiplier

  for (let step = 1; step <= periodsAhead; step++) {
    // Increment month
    let projMonth = lastMonth + step;
    let projYear = lastYear;
    while (projMonth > 12) {
      projMonth -= 12;
      projYear += 1;
    }
    const monthFormatted = projMonth < 10 ? `0${projMonth}` : `${projMonth}`;
    const periodName = `${projYear}-${monthFormatted}`;

    // Blend linear regression and Holt trend (60% Holt, 40% Linear)
    const linProj = slope * (n - 1 + step) + intercept;
    const holtProj = level + step * trend;
    const predictedValue = Math.max(0, Math.round((0.6 * holtProj + 0.4 * linProj) * 100) / 100);

    // Confidence interval expands with forecast horizon
    const marginOfError = Math.round(tCritical * stdError * Math.sqrt(1 + step * 0.15) * 100) / 100;
    const lowerBound = Math.max(0, Math.round((predictedValue - marginOfError) * 100) / 100);
    const upperBound = Math.round((predictedValue + marginOfError) * 100) / 100;

    projections.push({
      period: periodName,
      predictedValue,
      lowerBound,
      upperBound,
      growthFromLastPct: yValues[n - 1] > 0
        ? Math.round(((predictedValue - yValues[n - 1]) / yValues[n - 1]) * 100)
        : 0
    });
  }

  return {
    metric: metric.toUpperCase(),
    modelUsed: 'Ensemble (Holt-Winters Exponential Smoothing + Linear Trend)',
    confidenceBand: 95,
    growthProjectionPct: projections.length > 0 ? projections[projections.length - 1].growthFromLastPct : 0,
    historical: historical.map(h => ({ period: h.period, value: Math.round(h.actual * 100) / 100 })),
    projections,
    disclaimer
  };
}

module.exports = {
  generateForecast
};
