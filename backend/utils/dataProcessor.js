/**
 * Data processor utility
 * Accepts parsed CSV data (array of row-objects) + an operation spec
 * from the AI and returns computed results ready for charting.
 */

/**
 * Apply an operation object onto a dataset.
 *
 * @param {Array<Object>} data  - parsed CSV rows
 * @param {Object} operation   - structured operation from Gemini
 * @returns {{ chartData: Array, insight: string }}
 */
function processData(data, operation) {
  const { type, xField, yField, metric = 'sum', topN, filterField, filterValue } = operation;

  if (!data || data.length === 0) {
    return { chartData: [], insight: 'No data available to process.' };
  }

  // --- Optional filter step -----------------------------------------------
  let workingData = data;
  if (filterField && filterValue !== undefined) {
    workingData = data.filter(
      (row) => String(row[filterField]).toLowerCase() === String(filterValue).toLowerCase()
    );
    if (workingData.length === 0) {
      return {
        chartData: [],
        insight: `No records found where ${filterField} = "${filterValue}".`
      };
    }
  }

  // --- Aggregation / dispatch per type ------------------------------------
  switch (type) {
    case 'bar':
    case 'line':
      return aggregateXY(workingData, xField, yField, metric, topN, type);

    case 'pie':
      return aggregatePie(workingData, xField, yField, metric, topN);

    case 'table':
      return buildTable(workingData, topN);

    case 'metric':
      return singleMetric(workingData, yField, metric);

    default:
      // Fall back to a simple bar chart showing the first two numeric-friendly cols
      return aggregateXY(workingData, xField, yField, metric, topN, 'bar');
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toNumber(val) {
  const n = parseFloat(String(val).replace(/[^0-9.\-]/g, ''));
  return isNaN(n) ? 0 : n;
}

function groupBy(data, field) {
  return data.reduce((acc, row) => {
    const key = row[field] ?? 'Unknown';
    if (!acc[key]) acc[key] = [];
    acc[key].push(row);
    return acc;
  }, {});
}

function applyMetric(rows, yField, metric) {
  const values = rows.map((r) => toNumber(r[yField]));
  switch (metric) {
    case 'average':
    case 'avg':
      return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    case 'count':
      return rows.length;
    case 'min':
      return Math.min(...values);
    case 'max':
      return Math.max(...values);
    case 'sum':
    default:
      return values.reduce((a, b) => a + b, 0);
  }
}

function aggregateXY(data, xField, yField, metric, topN, chartType) {
  if (!xField || !yField) {
    // Auto-detect fields
    const cols = Object.keys(data[0] || {});
    xField = xField || cols[0];
    yField = yField || cols[1] || cols[0];
  }

  const groups = groupBy(data, xField);
  let chartData = Object.entries(groups).map(([key, rows]) => ({
    name: key,
    value: parseFloat(applyMetric(rows, yField, metric).toFixed(2))
  }));

  // Sort descending for top-N bar charts
  if (chartType === 'bar' || topN) {
    chartData.sort((a, b) => b.value - a.value);
  }

  if (topN && topN > 0) {
    chartData = chartData.slice(0, topN);
  }

  const total = chartData.reduce((s, d) => s + d.value, 0);
  const highest = chartData[0];
  const metricLabel = metric === 'count' ? 'count' : `total ${yField}`;

  const insight = highest
    ? `${highest.name} has the highest ${metricLabel} (${highest.value.toLocaleString()}). ` +
      `Overall ${metricLabel} across ${chartData.length} categories: ${total.toLocaleString()}.`
    : 'No data to display.';

  return { chartData, insight };
}

function aggregatePie(data, xField, yField, metric, topN) {
  const result = aggregateXY(data, xField, yField, metric, topN, 'pie');
  const total = result.chartData.reduce((s, d) => s + d.value, 0);

  result.chartData = result.chartData.map((d) => ({
    ...d,
    percentage: total > 0 ? ((d.value / total) * 100).toFixed(1) : '0'
  }));

  if (result.chartData[0]) {
    const top = result.chartData[0];
    result.insight = `${top.name} accounts for ${top.percentage}% of the total.`;
  }

  return result;
}

function buildTable(data, topN) {
  const rows = topN ? data.slice(0, topN) : data;
  return {
    chartData: rows,
    insight: `Showing ${rows.length} record${rows.length !== 1 ? 's' : ''}.`
  };
}

function singleMetric(data, yField, metric) {
  const value = applyMetric(data, yField, metric);
  const insight = `The ${metric} of ${yField} across ${data.length} records is ${value.toLocaleString()}.`;
  return {
    chartData: [{ name: metric, value }],
    insight
  };
}

module.exports = { processData };
