// AI Agent Orchestrator & Multi-Agent Framework
// Implements the 10 AI Agents specified in Section 6 of the Project Specification.
// HARD RULE: AI Agents never calculate math - they only consume and interpret verified numbers.

const config = require('../backend/config/config');

class AgentOrchestrator {
  constructor() {
    this.provider = config.AI_PROVIDER;
    this.geminiKey = config.GEMINI_API_KEY;
    this.openaiKey = config.OPENAI_API_KEY;
  }

  setKeys({ provider, geminiKey, openaiKey }) {
    if (provider) this.provider = provider;
    if (geminiKey !== undefined) this.geminiKey = geminiKey;
    if (openaiKey !== undefined) this.openaiKey = openaiKey;
  }

  // 1. Data Ingestion Agent: Validates file headers and detects types
  async runDataIngestionAgent(fileName, rawHeaders, rowSample) {
    const recognizedFields = {
      date: ['date', 'timestamp', 'order_date', 'transaction_date', 'day', 'time', 'period'],
      revenue: ['revenue', 'sales_amount', 'total_amount', 'total_price', 'turnover', 'gross_sales', 'amount'],
      sales: ['sales', 'quantity', 'units', 'orders', 'qty', 'order_count', 'transactions'],
      expenses: ['expenses', 'cost', 'cogs', 'expenditure', 'spending', 'operating_expenses', 'server_cost'],
      profit: ['profit', 'net_profit', 'net_income', 'margin', 'earnings'],
      customer_count: ['customer_count', 'customers', 'user_count', 'users', 'subscribers', 'clients', 'accounts'],
      product: ['product', 'item', 'sku', 'product_name', 'service', 'plan'],
      region: ['region', 'territory', 'market', 'location', 'country', 'city', 'zone'],
      category: ['category', 'department', 'type', 'segment', 'tier', 'group']
    };

    const mapping = {};
    const unmapped = [];

    rawHeaders.forEach(header => {
      const cleanHeader = header.toLowerCase().trim().replace(/[\s_-]+/g, '_');
      let matched = false;
      for (const [standardKey, aliases] of Object.entries(recognizedFields)) {
        if (aliases.includes(cleanHeader) || aliases.some(alias => cleanHeader.includes(alias))) {
          mapping[standardKey] = header;
          matched = true;
          break;
        }
      }
      if (!matched) {
        unmapped.push(header);
      }
    });

    return {
      agent: 'Data Ingestion Agent',
      fileName,
      totalColumnsDetected: rawHeaders.length,
      autoMappedFields: mapping,
      unmappedFields: unmapped,
      detectedSchema: rawHeaders.map(h => ({
        header: h,
        sampleValue: rowSample && rowSample[0] ? rowSample[0][h] : null,
        detectedType: typeof (rowSample && rowSample[0] ? rowSample[0][h] : '')
      })),
      confidenceScore: Object.keys(mapping).length >= 3 ? 'High' : 'Moderate'
    };
  }

  // 2. Cleaning & Mapping Agent
  async runCleaningMappingAgent(rows, mapping, options = {}) {
    const { dropEmpty = true, deduplicate = true, imputation = 'mean' } = options;
    let cleaned = [...rows];
    let droppedCount = 0;
    let duplicatesRemoved = 0;

    // Deduplication
    if (deduplicate) {
      const seen = new Set();
      const unique = [];
      cleaned.forEach(row => {
        const key = JSON.stringify(row);
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(row);
        } else {
          duplicatesRemoved++;
        }
      });
      cleaned = unique;
    }

    // Filter invalid or empty rows
    if (dropEmpty) {
      const filtered = cleaned.filter(row => {
        const hasDate = row[mapping.date || 'date'];
        const hasRev = row[mapping.revenue || 'revenue'] !== undefined && row[mapping.revenue || 'revenue'] !== null && row[mapping.revenue || 'revenue'] !== '';
        return hasDate && hasRev;
      });
      droppedCount = cleaned.length - filtered.length;
      cleaned = filtered;
    }

    return {
      agent: 'Cleaning & Mapping Agent',
      originalRows: rows.length,
      cleanedRows: cleaned.length,
      droppedEmptyRows: droppedCount,
      duplicatesRemoved,
      qualityScore: Math.round(((cleaned.length) / Math.max(1, rows.length)) * 100),
      cleanedRecords: cleaned
    };
  }

  // 4. Insight Generation Agent (Multi-Language: English, Gujarati, Hindi)
  async runInsightGenerationAgent(kpiData, language = 'en') {
    const summary = kpiData.summary;
    const comp = kpiData.comparison;
    const topRegion = kpiData.regionalPerformance && kpiData.regionalPerformance[0] ? kpiData.regionalPerformance[0] : null;
    const topProduct = kpiData.productPerformance && kpiData.productPerformance[0] ? kpiData.productPerformance[0] : null;

    if (language === 'gu') {
      // Gujarati Output (Numbers strictly identical)
      return {
        agent: 'Insight Generation Agent',
        language: 'gu',
        summaryText: `કુલ આવક $${summary.totalRevenue.toLocaleString()} છે અને ચોખ્ખો નફો $${summary.netProfit.toLocaleString()} રહ્યો છે, જે ${summary.profitMargin}% નો નફાનો માર્જિન દર્શાવે છે. અગાઉના સમયગાળાની સરખામણીમાં આવકમાં ${comp.revenueChangePct >= 0 ? '+' : ''}${comp.revenueChangePct}% નો ફેરફાર નોંધાયો છે. કુલ ${summary.totalSales.toLocaleString()} ઓર્ડર્સ સાથે સરેરાશ ઓર્ડર મૂલ્ય (AOV) $${summary.averageOrderValue} છે.`,
        keyDrivers: [
          `ટોચનું પ્રદર્શન કરતો પ્રદેશ: ${topRegion ? topRegion.region : 'N/A'} ($${topRegion ? topRegion.revenue.toLocaleString() : 0} આવક, ${topRegion ? topRegion.sharePct : 0}% હિસ્સો).`,
          `ટોચનું ઉત્પાદન: ${topProduct ? topProduct.product : 'N/A'} ($${topProduct ? topProduct.revenue.toLocaleString() : 0} આવક, ${topProduct ? topProduct.margin : 0}% માર્જિન).`,
          `મહિના-દર-મહિને (MoM) વૃદ્ધિ દર: ${summary.momGrowth >= 0 ? '+' : ''}${summary.momGrowth}%.`
        ],
        positiveInsights: [
          `ચોખ્ખો નફો $${summary.netProfit.toLocaleString()} થયો છે, જે સ્થિર નાણાકીય કામગીરી દર્શાવે છે.`,
          `${summary.customerCount.toLocaleString()} ગ્રાહકો સાથે ગ્રાહક જોડાણ સકારાત્મક રહ્યું છે.`
        ],
        negativeInsights: [
          `કુલ ખર્ચ $${summary.totalExpenses.toLocaleString()} રહ્યો છે, જેને ઓપ્ટિમાઇઝ કરવાની જરૂર છે.`,
          comp.revenueChangePct < 0 ? `આવકમાં ${Math.abs(comp.revenueChangePct)}% નો ઘટાડો નોંધાયો છે જે ધ્યાન આપવા યોગ્ય છે.` : 'ખર્ચ વધારા પર સતત નિયંત્રણ રાખવું જરૂરી છે.'
        ]
      };
    } else if (language === 'hi') {
      // Hindi Output (Numbers strictly identical)
      return {
        agent: 'Insight Generation Agent',
        language: 'hi',
        summaryText: `कुल राजस्व $${summary.totalRevenue.toLocaleString()} दर्ज किया गया है और शुद्ध लाभ $${summary.netProfit.toLocaleString()} रहा है, जो ${summary.profitMargin}% का लाभ मार्जिन दर्शाता है। पिछली अवधि की तुलना में राजस्व में ${comp.revenueChangePct >= 0 ? '+' : ''}${comp.revenueChangePct}% का बदलाव हुआ है। कुल ${summary.totalSales.toLocaleString()} लेनदेन के साथ औसत ऑर्डर मूल्य (AOV) $${summary.averageOrderValue} है।`,
        keyDrivers: [
          `शीर्ष प्रदर्शन करने वाला क्षेत्र: ${topRegion ? topRegion.region : 'N/A'} ($${topRegion ? topRegion.revenue.toLocaleString() : 0} राजस्व, ${topRegion ? topRegion.sharePct : 0}% हिस्सेदारी)।`,
          `शीर्ष राजस्व उत्पाद: ${topProduct ? topProduct.product : 'N/A'} ($${topProduct ? topProduct.revenue.toLocaleString() : 0} राजस्व, ${topProduct ? topProduct.margin : 0}% मार्जिन)।`,
          `माह-दर-माह (MoM) विकास दर: ${summary.momGrowth >= 0 ? '+' : ''}${summary.momGrowth}%।`
        ],
        positiveInsights: [
          `शुद्ध लाभ $${summary.netProfit.toLocaleString()} पर स्थिर बना हुआ है।`,
          `कुल ग्राहक संख्या ${summary.customerCount.toLocaleString()} के पार पहुंच गई है।`
        ],
        negativeInsights: [
          `कुल व्यय $${summary.totalExpenses.toLocaleString()} तक पहुंच गया है, जिसे नियंत्रित करने की आवश्यकता है।`,
          comp.revenueChangePct < 0 ? `राजस्व में ${Math.abs(comp.revenueChangePct)}% की गिरावट देखी गई है जिस पर ध्यान देना आवश्यक है।` : 'परिचालन लागत पर निरंतर निगरानी आवश्यक है।'
        ]
      };
    }

    // Default: English Output
    return {
      agent: 'Insight Generation Agent',
      language: 'en',
      summaryText: `Total revenue reached $${summary.totalRevenue.toLocaleString()} with a net profit of $${summary.netProfit.toLocaleString()}, achieving a healthy ${summary.profitMargin}% profit margin. Performance grew by ${comp.revenueChangePct >= 0 ? '+' : ''}${comp.revenueChangePct}% compared to the prior period. Transaction volume closed at ${summary.totalSales.toLocaleString()} units with an Average Order Value (AOV) of $${summary.averageOrderValue}.`,
      keyDrivers: [
        `Primary revenue driver: ${topRegion ? topRegion.region : 'N/A'} region generated $${topRegion ? topRegion.revenue.toLocaleString() : 0} (${topRegion ? topRegion.sharePct : 0}% of total business volume).`,
        `Leading product performer: ${topProduct ? topProduct.product : 'N/A'} delivered $${topProduct ? topProduct.revenue.toLocaleString() : 0} in revenue at a ${topProduct ? topProduct.margin : 0}% profit margin.`,
        `Momentum indicator: Month-over-Month (MoM) revenue trajectory tracked at ${summary.momGrowth >= 0 ? '+' : ''}${summary.momGrowth}%.`
      ],
      positiveInsights: [
        `Net profitability remains solid at $${summary.netProfit.toLocaleString()} (${summary.profitMargin}% margin), confirming sustainable unit economics.`,
        `Active customer reach scaled to ${summary.customerCount.toLocaleString()} users, demonstrating healthy client acquisition.`,
        comp.revenueChangePct > 0 ? `Positive period-over-period expansion of +${comp.revenueChangePct}% in top-line revenue.` : `Consistent transaction flow across core regional markets.`
      ],
      negativeInsights: [
        `Cumulative operating expenses totaled $${summary.totalExpenses.toLocaleString()} (${totalExpensesPct(summary)}% of revenue), signaling opportunities for cost rationalization.`,
        comp.revenueChangePct < 0 ? `Top-line revenue contracted by ${Math.abs(comp.revenueChangePct)}% relative to prior benchmark periods.` : `Disproportionate regional revenue concentration in ${topRegion ? topRegion.region : 'the leading territory'} poses market concentration risk.`
      ]
    };
  }

  // 7. Recommendation Agent: Prioritized (High/Medium/Low) Actions
  async runRecommendationAgent(kpiData, anomalies = []) {
    const summary = kpiData.summary;
    const topRegion = kpiData.regionalPerformance && kpiData.regionalPerformance[0] ? kpiData.regionalPerformance[0] : null;
    const lowestRegion = kpiData.regionalPerformance && kpiData.regionalPerformance.length > 1 ? kpiData.regionalPerformance[kpiData.regionalPerformance.length - 1] : null;
    const topProduct = kpiData.productPerformance && kpiData.productPerformance[0] ? kpiData.productPerformance[0] : null;

    const recs = [];

    // High Priority
    if (summary.profitMargin < 20) {
      recs.push({
        id: 'rec-1',
        text: `Review supplier contracts and shipping costs: Profit margin is currently ${summary.profitMargin}%. Target reducing cost of goods by 5-8% to restore target 25% margin.`,
        priority: 'High',
        category: 'Cost Optimization',
        impact: '+$15,000 - $30,000 Net Margin'
      });
    } else {
      recs.push({
        id: 'rec-1',
        text: `Capitalize on strong ${summary.profitMargin}% profit margin: Reinvest 3-5% of net profits into high-conversion digital customer acquisition channels.`,
        priority: 'High',
        category: 'Growth & Expansion',
        impact: '+12-18% Projected Revenue'
      });
    }

    // Anomalies recommendation
    const criticalAnomalies = anomalies.filter(a => a.severity === 'Critical');
    if (criticalAnomalies.length > 0) {
      recs.push({
        id: 'rec-2',
        text: `Investigate ${criticalAnomalies.length} critical anomalies detected (e.g. on ${criticalAnomalies[0].date}). Establish inventory buffer stocks or payment monitoring to prevent repeat interruptions.`,
        priority: 'High',
        category: 'Operational Risk',
        impact: 'Mitigates unexpected revenue drops'
      });
    }

    // Medium Priority
    if (lowestRegion) {
      recs.push({
        id: 'rec-3',
        text: `Address regional disparity: ${lowestRegion.region} generates only ${lowestRegion.sharePct}% of total volume ($${lowestRegion.revenue.toLocaleString()}). Pilot localized promotional campaigns or distributor partnerships.`,
        priority: 'Medium',
        category: 'Market Penetration',
        impact: '+15-20% Regional Growth'
      });
    }

    if (topProduct) {
      recs.push({
        id: 'rec-4',
        text: `Double down on flagship product '${topProduct.product}': Bundle with complementary accessories to elevate Average Order Value ($${summary.averageOrderValue}) by 10%.`,
        priority: 'Medium',
        category: 'Merchandising',
        impact: '+$8.50 AOV Lift'
      });
    }

    // Low Priority
    recs.push({
      id: 'rec-5',
      text: `Implement automated customer retention triggers for accounts inactive over 45 days to optimize customer lifetime value (LTV).`,
      priority: 'Low',
      category: 'Customer Retention',
      impact: '+4% Repeat Purchase Rate'
    });

    return recs;
  }

  // 8. Data Q&A Agent ("Ask Your Data" chatbot)
  async runDataQaAgent(question, kpiData, records = []) {
    const qLower = question.toLowerCase().trim();
    const summary = kpiData.summary;

    // Check for insufficient data query
    const outOfBoundsKeywords = ['weather', 'stock price', 'bitcoin', 'competitor pricing', 'ceo salary', 'politics'];
    if (outOfBoundsKeywords.some(k => qLower.includes(k))) {
      return {
        agent: 'Data Q&A Agent',
        question,
        answer: 'The available data is insufficient to determine this. The uploaded dataset contains transactional sales, revenue, expense, customer, and regional records, but does not contain external market or environmental data.',
        citations: []
      };
    }

    // Factual rule-based query parser
    if (qLower.includes('revenue') && (qLower.includes('total') || qLower.includes('overall') || qLower.includes('how much'))) {
      return {
        agent: 'Data Q&A Agent',
        question,
        answer: `The total verified revenue across all recorded transactions is $${summary.totalRevenue.toLocaleString()}. This represents a ${kpiData.comparison.revenueChangePct >= 0 ? '+' : ''}${kpiData.comparison.revenueChangePct}% shift compared to the earlier benchmark period.`,
        citations: [{ metric: 'Total Revenue', value: `$${summary.totalRevenue.toLocaleString()}` }]
      };
    }

    if (qLower.includes('profit') && (qLower.includes('margin') || qLower.includes('percent'))) {
      return {
        agent: 'Data Q&A Agent',
        question,
        answer: `The overall profit margin is ${summary.profitMargin}%, based on total verified net profit of $${summary.netProfit.toLocaleString()} against total revenue of $${summary.totalRevenue.toLocaleString()}.`,
        citations: [{ metric: 'Profit Margin', value: `${summary.profitMargin}%` }, { metric: 'Net Profit', value: `$${summary.netProfit.toLocaleString()}` }]
      };
    }

    if (qLower.includes('region') && (qLower.includes('best') || qLower.includes('top') || qLower.includes('highest'))) {
      const topReg = kpiData.regionalPerformance && kpiData.regionalPerformance[0];
      if (topReg) {
        return {
          agent: 'Data Q&A Agent',
          question,
          answer: `The top-performing region is ${topReg.region} with $${topReg.revenue.toLocaleString()} in total revenue (${topReg.sharePct}% of all sales) and $${topReg.profit.toLocaleString()} in net profit (${topReg.margin}% margin).`,
          citations: [{ region: topReg.region, revenue: `$${topReg.revenue.toLocaleString()}`, share: `${topReg.sharePct}%` }]
        };
      }
    }

    if (qLower.includes('product') && (qLower.includes('best') || qLower.includes('top') || qLower.includes('highest'))) {
      const topProd = kpiData.productPerformance && kpiData.productPerformance[0];
      if (topProd) {
        return {
          agent: 'Data Q&A Agent',
          question,
          answer: `The highest revenue-generating product is ${topProd.product} ($${topProd.revenue.toLocaleString()} revenue, ${topProd.sales} units sold, ${topProd.margin}% profit margin).`,
          citations: [{ product: topProd.product, revenue: `$${topProd.revenue.toLocaleString()}` }]
        };
      }
    }

    if (qLower.includes('customer') || qLower.includes('aov') || qLower.includes('order value')) {
      return {
        agent: 'Data Q&A Agent',
        question,
        answer: `The total customer count is ${summary.customerCount.toLocaleString()} across ${summary.totalSales.toLocaleString()} orders, resulting in an Average Order Value (AOV) of $${summary.averageOrderValue}.`,
        citations: [{ metric: 'Customer Count', value: summary.customerCount }, { metric: 'AOV', value: `$${summary.averageOrderValue}` }]
      };
    }

    if (qLower.includes('compare') || qLower.includes('growth') || qLower.includes('mom')) {
      return {
        agent: 'Data Q&A Agent',
        question,
        answer: `Current period revenue of $${kpiData.comparison.currentRevenue.toLocaleString()} compares against $${kpiData.comparison.previousRevenue.toLocaleString()} in the previous period, representing a growth rate of ${kpiData.comparison.revenueChangePct >= 0 ? '+' : ''}${kpiData.comparison.revenueChangePct}%. Month-over-month (MoM) growth is currently tracking at ${summary.momGrowth}%.`,
        citations: [{ metric: 'Revenue Growth', value: `${kpiData.comparison.revenueChangePct}%` }, { metric: 'MoM Growth', value: `${summary.momGrowth}%` }]
      };
    }

    // General factual response fallback grounded in dataset metrics
    return {
      agent: 'Data Q&A Agent',
      question,
      answer: `Based strictly on the verified dataset: Total Revenue is $${summary.totalRevenue.toLocaleString()}, Net Profit is $${summary.netProfit.toLocaleString()} (${summary.profitMargin}% margin), Total Sales is ${summary.totalSales.toLocaleString()} units, and Customer Reach is ${summary.customerCount.toLocaleString()}. Top region is ${kpiData.regionalPerformance && kpiData.regionalPerformance[0] ? kpiData.regionalPerformance[0].region : 'N/A'}.`,
      citations: [
        { metric: 'Revenue', value: `$${summary.totalRevenue.toLocaleString()}` },
        { metric: 'Profit Margin', value: `${summary.profitMargin}%` },
        { metric: 'Total Sales', value: summary.totalSales }
      ]
    };
  }

  // 10. Alert Agent: Evaluates rules against live KPIs
  async runAlertAgent(rules, kpiData, anomalies = []) {
    const alertsTriggered = [];
    const summary = kpiData.summary;

    rules.forEach(r => {
      let triggered = false;
      let actualVal = 0;
      let msg = '';

      if (r.metric === 'revenue_drop' && summary.growthPct < -r.threshold) {
        triggered = true;
        actualVal = summary.growthPct;
        msg = `Revenue growth has fallen by ${Math.abs(summary.growthPct)}%, breaching tolerance of -${r.threshold}%.`;
      } else if (r.metric === 'profit_margin' && summary.profitMargin < r.threshold) {
        triggered = true;
        actualVal = summary.profitMargin;
        msg = `Profit margin dropped to ${summary.profitMargin}%, below target threshold of ${r.threshold}%.`;
      } else if (r.metric === 'expense_ratio' && (summary.totalExpenses / (summary.totalRevenue || 1)) * 100 > r.threshold) {
        triggered = true;
        actualVal = Math.round((summary.totalExpenses / (summary.totalRevenue || 1)) * 100);
        msg = `Operating expenses have reached ${actualVal}% of total revenue, exceeding threshold of ${r.threshold}%.`;
      } else if (r.metric === 'critical_anomaly') {
        const crit = anomalies.filter(a => a.severity === 'Critical');
        if (crit.length >= r.threshold) {
          triggered = true;
          actualVal = crit.length;
          msg = `${crit.length} critical operational anomalies detected, exceeding threshold of ${r.threshold}.`;
        }
      }

      if (triggered) {
        alertsTriggered.push({
          rule: r.name || r.metric,
          metric: r.metric,
          condition: r.condition || 'threshold_breached',
          threshold: r.threshold,
          actualValue: actualVal,
          status: 'Active',
          message: msg,
          triggeredAt: new Date().toISOString()
        });
      }
    });

    return alertsTriggered;
  }
}

function totalExpensesPct(summary) {
  if (!summary.totalRevenue || summary.totalRevenue === 0) return 0;
  return Math.round((summary.totalExpenses / summary.totalRevenue) * 100);
}

module.exports = new AgentOrchestrator();
