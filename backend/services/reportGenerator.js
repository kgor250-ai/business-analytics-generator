// Report Generation Service
// Assembles Executive Summary, Verified KPIs, Monthly Trends, Regional Matrix, Anomalies, Forecasts, and Recommendations.

function generateReportData(dataset, kpiData, insights, anomalies, forecast, recommendations) {
  const summary = kpiData.summary;
  const comp = kpiData.comparison;

  const htmlReport = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Executive Business Intelligence & Predictive Analytics Report</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; line-height: 1.6; padding: 40px; background: #fff; }
    h1 { color: #0f172a; border-bottom: 3px solid #3b82f6; padding-bottom: 12px; margin-bottom: 8px; font-size: 26px; }
    h2 { color: #1e3a8a; margin-top: 30px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; font-size: 18px; }
    .meta { color: #64748b; font-size: 13px; margin-bottom: 25px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 15px; }
    .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; }
    .kpi-label { font-size: 12px; text-transform: uppercase; color: #64748b; font-weight: 600; }
    .kpi-val { font-size: 22px; font-weight: 700; color: #0f172a; margin: 6px 0; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
    .badge-pos { background: #dcfce7; color: #15803d; }
    .badge-neg { background: #fee2e2; color: #b91c1c; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
    th { background: #f1f5f9; text-align: left; padding: 10px; border: 1px solid #e2e8f0; font-weight: 600; }
    td { padding: 8px 10px; border: 1px solid #e2e8f0; }
    .rec-item { background: #f8fafc; border-left: 4px solid #3b82f6; padding: 12px 16px; margin-bottom: 12px; border-radius: 0 6px 6px 0; }
    .rec-priority { font-weight: 700; font-size: 12px; text-transform: uppercase; }
    .disclaimer { margin-top: 40px; padding: 14px; background: #fffbeb; border: 1px solid #fef3c7; color: #92400e; font-size: 12px; border-radius: 6px; }
  </style>
</head>
<body>
  <h1>Executive Business Intelligence & Predictive Analytics Report</h1>
  <div class="meta">
    <strong>Dataset:</strong> ${dataset.filename || 'Business_Dataset.csv'} | 
    <strong>Generated Date:</strong> ${new Date().toLocaleDateString()} | 
    <strong>Records Analyzed:</strong> ${kpiData.totalRecords || 0}
  </div>

  <h2>1. Executive Summary</h2>
  <p>${insights.summaryText || 'Analysis completed successfully with verified KPIs.'}</p>

  <h2>2. Key Performance Indicators (KPIs)</h2>
  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-label">Total Revenue</div>
      <div class="kpi-val">$${summary.totalRevenue.toLocaleString()}</div>
      <span class="badge ${comp.revenueChangePct >= 0 ? 'badge-pos' : 'badge-neg'}">
        ${comp.revenueChangePct >= 0 ? '+' : ''}${comp.revenueChangePct}% vs Prior
      </span>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Net Profit</div>
      <div class="kpi-val">$${summary.netProfit.toLocaleString()}</div>
      <span class="badge badge-pos">${summary.profitMargin}% Margin</span>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Sales / Orders</div>
      <div class="kpi-val">${summary.totalSales.toLocaleString()}</div>
      <span class="badge ${comp.salesChangePct >= 0 ? 'badge-pos' : 'badge-neg'}">
        ${comp.salesChangePct >= 0 ? '+' : ''}${comp.salesChangePct}% vs Prior
      </span>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Average Order Value</div>
      <div class="kpi-val">$${summary.averageOrderValue}</div>
      <span class="badge badge-pos">${summary.customerCount.toLocaleString()} Customers</span>
    </div>
  </div>

  <h2>3. Key Drivers & Diagnostic Insights</h2>
  <ul>
    ${(insights.keyDrivers || []).map(d => `<li>${d}</li>`).join('')}
  </ul>

  <h2>4. Regional Performance Ranking</h2>
  <table>
    <thead>
      <tr>
        <th>Region</th>
        <th>Revenue</th>
        <th>Expenses</th>
        <th>Net Profit</th>
        <th>Profit Margin</th>
        <th>Market Share</th>
      </tr>
    </thead>
    <tbody>
      ${(kpiData.regionalPerformance || []).map(r => `
        <tr>
          <td><strong>${r.region}</strong></td>
          <td>$${r.revenue.toLocaleString()}</td>
          <td>$${r.expenses.toLocaleString()}</td>
          <td>$${r.profit.toLocaleString()}</td>
          <td>${r.margin}%</td>
          <td>${r.sharePct}%</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <h2>5. Anomaly Detection & Risk Warnings</h2>
  ${anomalies && anomalies.length > 0 ? `
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Metric</th>
          <th>Expected Value</th>
          <th>Actual Value</th>
          <th>Severity</th>
          <th>Reason</th>
        </tr>
      </thead>
      <tbody>
        ${anomalies.slice(0, 8).map(a => `
          <tr>
            <td>${a.date}</td>
            <td><strong>${a.metric}</strong></td>
            <td>$${(a.expected_value || 0).toLocaleString()}</td>
            <td>$${(a.actual_value || 0).toLocaleString()}</td>
            <td><span class="badge ${a.severity === 'Critical' ? 'badge-neg' : 'badge-pos'}">${a.severity}</span></td>
            <td>${a.reason}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : '<p>No anomalous patterns detected outside standard statistical thresholds.</p>'}

  <h2>6. Time-Series Predictive Forecast (Next Periods)</h2>
  <table>
    <thead>
      <tr>
        <th>Forecast Period</th>
        <th>Projected Value</th>
        <th>Lower Confidence Bound (95%)</th>
        <th>Upper Confidence Bound (95%)</th>
      </tr>
    </thead>
    <tbody>
      ${(forecast.projections || []).map(p => `
        <tr>
          <td><strong>${p.period}</strong></td>
          <td>$${p.predictedValue.toLocaleString()}</td>
          <td>$${p.lowerBound.toLocaleString()}</td>
          <td>$${p.upperBound.toLocaleString()}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <h2>7. Actionable Recommendations</h2>
  ${(recommendations || []).map(r => `
    <div class="rec-item">
      <span class="rec-priority" style="color: ${r.priority === 'High' ? '#dc2626' : r.priority === 'Medium' ? '#d97706' : '#2563eb'}">
        [${r.priority} Priority - ${r.category || 'Strategy'}]
      </span>
      <p style="margin: 4px 0 2px 0;">${r.text}</p>
      <small style="color: #64748b;"><strong>Expected Impact:</strong> ${r.impact || 'Positive operational improvement'}</small>
    </div>
  `).join('')}

  <div class="disclaimer">
    <strong>Mandatory AI Safety Notice:</strong> All historical metrics, regional totals, and mathematical computations in this report were verified by the deterministic backend analytics engine. AI agents were utilized strictly for natural-language synthesis and explanation without altering verified data. Projections are mathematical estimates.
  </div>
</body>
</html>
`;

  return {
    title: `BI_Report_${dataset.filename || 'Business_Dataset'}_${Date.now()}`,
    html: htmlReport,
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  generateReportData
};
