// Deterministic KPI & Analytics Engine
// HARD RULE: This engine computes exact mathematical metrics. AI agents consume these verified results and NEVER calculate or invent numbers.

function calculateKPIs(records, targets = []) {
  if (!records || records.length === 0) {
    return {
      summary: {
        totalRevenue: 0,
        totalSales: 0,
        totalExpenses: 0,
        netProfit: 0,
        profitMargin: 0,
        customerCount: 0,
        averageOrderValue: 0,
        growthPct: 0,
        conversionRate: 0,
        targetAchievement: 0,
        momGrowth: 0,
        yoyGrowth: 0
      },
      comparison: {
        previousRevenue: 0,
        previousSales: 0,
        previousProfit: 0,
        revenueChangePct: 0,
        salesChangePct: 0,
        profitChangePct: 0
      },
      monthlyTrends: [],
      regionalPerformance: [],
      productPerformance: [],
      categoryPerformance: []
    };
  }

  // Sort records chronologically
  const sorted = [...records].sort((a, b) => new Date(a.date) - new Date(b.date));

  // Compute totals
  let totalRevenue = 0;
  let totalSales = 0;
  let totalExpenses = 0;
  let totalProfit = 0;
  let totalCustomers = 0;

  sorted.forEach(r => {
    const rev = parseFloat(r.revenue) || 0;
    const sale = parseInt(r.sales, 10) || 0;
    const exp = parseFloat(r.expenses) || 0;
    const prof = r.profit !== undefined && r.profit !== null ? parseFloat(r.profit) : (rev - exp);
    const cust = parseInt(r.customer_count, 10) || 0;

    totalRevenue += rev;
    totalSales += sale;
    totalExpenses += exp;
    totalProfit += prof;
    totalCustomers += cust;
  });

  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const aov = totalSales > 0 ? (totalRevenue / totalSales) : 0;
  const conversionRate = totalCustomers > 0 ? Math.min(100, (totalSales / totalCustomers) * 100) : 0;

  // Split into two halves for period comparison (e.g. current vs prior)
  const midIndex = Math.floor(sorted.length / 2);
  const priorPeriod = sorted.slice(0, midIndex);
  const currentPeriod = sorted.slice(midIndex);

  const priorRev = priorPeriod.reduce((acc, r) => acc + (parseFloat(r.revenue) || 0), 0);
  const currentRev = currentPeriod.reduce((acc, r) => acc + (parseFloat(r.revenue) || 0), 0);
  const priorSales = priorPeriod.reduce((acc, r) => acc + (parseInt(r.sales, 10) || 0), 0);
  const currentSales = currentPeriod.reduce((acc, r) => acc + (parseInt(r.sales, 10) || 0), 0);
  const priorExp = priorPeriod.reduce((acc, r) => acc + (parseFloat(r.expenses) || 0), 0);
  const currentExp = currentPeriod.reduce((acc, r) => acc + (parseFloat(r.expenses) || 0), 0);
  const priorProf = priorRev - priorExp;
  const currentProf = currentRev - currentExp;

  const revChangePct = priorRev > 0 ? ((currentRev - priorRev) / priorRev) * 100 : 0;
  const salesChangePct = priorSales > 0 ? ((currentSales - priorSales) / priorSales) * 100 : 0;
  const profChangePct = priorProf !== 0 ? ((currentProf - priorProf) / Math.abs(priorProf)) * 100 : 0;

  // Monthly breakdown
  const monthMap = {};
  sorted.forEach(r => {
    const d = new Date(r.date);
    const monthKey = !isNaN(d.getTime()) ? d.toISOString().substring(0, 7) : 'Unknown';
    if (!monthMap[monthKey]) {
      monthMap[monthKey] = {
        period: monthKey,
        revenue: 0,
        sales: 0,
        expenses: 0,
        profit: 0,
        customerCount: 0
      };
    }
    const rev = parseFloat(r.revenue) || 0;
    const sale = parseInt(r.sales, 10) || 0;
    const exp = parseFloat(r.expenses) || 0;
    monthMap[monthKey].revenue += rev;
    monthMap[monthKey].sales += sale;
    monthMap[monthKey].expenses += exp;
    monthMap[monthKey].profit += (rev - exp);
    monthMap[monthKey].customerCount += (parseInt(r.customer_count, 10) || 0);
  });

  const monthlyTrends = Object.values(monthMap).sort((a, b) => a.period.localeCompare(b.period)).map(m => ({
    ...m,
    revenue: round(m.revenue),
    sales: m.sales,
    expenses: round(m.expenses),
    profit: round(m.profit),
    margin: m.revenue > 0 ? round((m.profit / m.revenue) * 100) : 0
  }));

  // Calculate MoM from the last 2 months if available
  let momGrowth = 0;
  if (monthlyTrends.length >= 2) {
    const lastM = monthlyTrends[monthlyTrends.length - 1].revenue;
    const prevM = monthlyTrends[monthlyTrends.length - 2].revenue;
    momGrowth = prevM > 0 ? ((lastM - prevM) / prevM) * 100 : 0;
  }

  // Regional breakdown
  const regionMap = {};
  sorted.forEach(r => {
    const reg = r.region || 'Unspecified';
    if (!regionMap[reg]) {
      regionMap[reg] = { region: reg, revenue: 0, sales: 0, expenses: 0, profit: 0, customers: 0 };
    }
    const rev = parseFloat(r.revenue) || 0;
    const sale = parseInt(r.sales, 10) || 0;
    const exp = parseFloat(r.expenses) || 0;
    regionMap[reg].revenue += rev;
    regionMap[reg].sales += sale;
    regionMap[reg].expenses += exp;
    regionMap[reg].profit += (rev - exp);
    regionMap[reg].customers += (parseInt(r.customer_count, 10) || 0);
  });

  const regionalPerformance = Object.values(regionMap).map(r => ({
    ...r,
    revenue: round(r.revenue),
    expenses: round(r.expenses),
    profit: round(r.profit),
    margin: r.revenue > 0 ? round((r.profit / r.revenue) * 100) : 0,
    sharePct: totalRevenue > 0 ? round((r.revenue / totalRevenue) * 100) : 0
  })).sort((a, b) => b.revenue - a.revenue);

  // Product breakdown
  const productMap = {};
  sorted.forEach(r => {
    const prod = r.product || 'Standard Product';
    const cat = r.category || 'General';
    if (!productMap[prod]) {
      productMap[prod] = { product: prod, category: cat, revenue: 0, sales: 0, expenses: 0, profit: 0 };
    }
    const rev = parseFloat(r.revenue) || 0;
    const sale = parseInt(r.sales, 10) || 0;
    const exp = parseFloat(r.expenses) || 0;
    productMap[prod].revenue += rev;
    productMap[prod].sales += sale;
    productMap[prod].expenses += exp;
    productMap[prod].profit += (rev - exp);
  });

  const productPerformance = Object.values(productMap).map(p => ({
    ...p,
    revenue: round(p.revenue),
    expenses: round(p.expenses),
    profit: round(p.profit),
    margin: p.revenue > 0 ? round((p.profit / p.revenue) * 100) : 0,
    sharePct: totalRevenue > 0 ? round((p.revenue / totalRevenue) * 100) : 0
  })).sort((a, b) => b.revenue - a.revenue);

  // Category breakdown
  const categoryMap = {};
  sorted.forEach(r => {
    const cat = r.category || 'General';
    if (!categoryMap[cat]) {
      categoryMap[cat] = { category: cat, revenue: 0, sales: 0, profit: 0 };
    }
    const rev = parseFloat(r.revenue) || 0;
    const sale = parseInt(r.sales, 10) || 0;
    const exp = parseFloat(r.expenses) || 0;
    categoryMap[cat].revenue += rev;
    categoryMap[cat].sales += sale;
    categoryMap[cat].profit += (rev - exp);
  });

  const categoryPerformance = Object.values(categoryMap).map(c => ({
    ...c,
    revenue: round(c.revenue),
    profit: round(c.profit),
    sharePct: totalRevenue > 0 ? round((c.revenue / totalRevenue) * 100) : 0
  })).sort((a, b) => b.revenue - a.revenue);

  // Target achievement
  let targetAchievement = 0;
  if (targets && targets.length > 0) {
    const revTarget = targets.find(t => t.metric === 'revenue' || t.metric === 'Revenue');
    if (revTarget && revTarget.target_value > 0) {
      targetAchievement = (totalRevenue / revTarget.target_value) * 100;
    }
  }

  return {
    summary: {
      totalRevenue: round(totalRevenue),
      totalSales,
      totalExpenses: round(totalExpenses),
      netProfit: round(totalProfit),
      profitMargin: round(profitMargin),
      customerCount: totalCustomers,
      averageOrderValue: round(aov),
      growthPct: round(revChangePct),
      conversionRate: round(conversionRate),
      targetAchievement: round(targetAchievement),
      momGrowth: round(momGrowth),
      yoyGrowth: round(revChangePct)
    },
    comparison: {
      previousRevenue: round(priorRev),
      currentRevenue: round(currentRev),
      previousSales: priorSales,
      currentSales,
      previousProfit: round(priorProf),
      currentProfit: round(currentProf),
      revenueChangePct: round(revChangePct),
      salesChangePct: round(salesChangePct),
      profitChangePct: round(profChangePct)
    },
    monthlyTrends,
    regionalPerformance,
    productPerformance,
    categoryPerformance,
    totalRecords: sorted.length
  };
}

function round(num, decimals = 2) {
  if (isNaN(num)) return 0;
  return Number(Math.round(num + 'e' + decimals) + 'e-' + decimals);
}

module.exports = {
  calculateKPIs,
  round
};
