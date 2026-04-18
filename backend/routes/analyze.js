const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { processData } = require('../utils/dataProcessor');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * POST /api/analyze
 * Body: { query: string, data: Array<Object>, columns: string[] }
 * Returns: { chartType, chartData, insight, operation }
 */
router.post('/analyze', async (req, res) => {
  try {
    const { query, data, columns } = req.body;

    if (!query || !data || !columns) {
      return res.status(400).json({ error: 'Missing required fields: query, data, columns' });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      return res.status(500).json({ error: 'Gemini API key not configured. Please add it to backend/.env' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    // Build a representative data sample (first 5 rows) so Gemini can
    // understand the schema without blowing up the context window.
    const sampleRows = data.slice(0, 5);

    const prompt = `You are an expert data analyst AI. A user has uploaded a CSV dataset and posed a natural-language question. Your job is to understand the question and return a structured JSON operation that describes exactly how to visualize or analyze the data.

DATASET COLUMNS: ${columns.join(', ')}

SAMPLE DATA (first 5 rows):
${JSON.stringify(sampleRows, null, 2)}

USER QUESTION: "${query}"

Return ONLY a valid JSON object (no markdown, no explanation) with this exact structure:
{
  "chartType": "bar" | "line" | "pie" | "table" | "metric",
  "xField": "<column to use for X-axis or grouping>",
  "yField": "<column to use for Y-axis or value>",
  "metric": "sum" | "average" | "count" | "min" | "max",
  "topN": <number or null>,
  "filterField": "<column to filter on, or null>",
  "filterValue": "<value to filter for, or null>",
  "title": "<short descriptive chart title>",
  "description": "<one sentence describing what this visualization reveals>"
}

Rules:
- Choose chartType based on context: bar for comparisons/rankings, line for trends over time, pie for proportions, table for raw records, metric for a single number.
- xField must exactly match one of the dataset columns (case-sensitive).
- yField must be a numeric column if chartType is bar/line/pie/metric.
- If the question asks for a "top N" ranking, set topN to that number.
- If no filter is needed, set filterField and filterValue to null.
- metric defaults to "sum" unless the question implies otherwise.
- Your response must be parseable by JSON.parse() — no trailing commas, no comments.`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();

    // Strip markdown fences if present
    const jsonText = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/, '')
      .trim();

    let operation;
    try {
      operation = JSON.parse(jsonText);
    } catch (parseErr) {
      console.error('Gemini returned invalid JSON:', rawText);
      return res.status(500).json({
        error: 'AI returned an unexpected response format. Please rephrase your query.',
        raw: rawText
      });
    }

    // Validate that xField/yField exist in our columns
    if (operation.xField && !columns.includes(operation.xField)) {
      // Try case-insensitive match
      const match = columns.find((c) => c.toLowerCase() === operation.xField.toLowerCase());
      if (match) operation.xField = match;
    }
    if (operation.yField && !columns.includes(operation.yField)) {
      const match = columns.find((c) => c.toLowerCase() === operation.yField.toLowerCase());
      if (match) operation.yField = match;
    }

    // Process data using the operation spec
    const { chartData, insight } = processData(data, {
      type: operation.chartType,
      xField: operation.xField,
      yField: operation.yField,
      metric: operation.metric || 'sum',
      topN: operation.topN,
      filterField: operation.filterField,
      filterValue: operation.filterValue
    });

    return res.json({
      chartType: operation.chartType,
      title: operation.title,
      description: operation.description,
      chartData,
      insight,
      operation
    });
  } catch (err) {
    console.error('Error in /api/analyze:', err);

    if (err.message && err.message.includes('API_KEY')) {
      return res.status(401).json({ error: 'Invalid Gemini API key. Please check your .env file.' });
    }

    return res.json({
      error: true,
      insight: err.message || 'Internal AI processing error.'
    });
  }
});

/**
 * POST /api/suggest
 * Body: { columns: string[], sampleData: Array<Object> }
 * Returns AI-generated suggested questions based on the dataset schema
 */
router.post('/suggest', async (req, res) => {
  try {
    const { columns, sampleData } = req.body;

    if (!columns || !sampleData) {
      return res.status(400).json({ error: 'Missing columns or sampleData' });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      // Return generic suggestions if no API key
      return res.json({
        suggestions: [
          'Show me the top 5 by value',
          'What is the distribution across categories?',
          'Show a trend over time',
          'What is the total sum?',
          'Show all records'
        ]
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `You are a data analyst assistant. Given this CSV dataset schema, generate exactly 5 insightful natural-language questions a user might ask about this data.

COLUMNS: ${columns.join(', ')}
SAMPLE DATA (first 3 rows): ${JSON.stringify(sampleData.slice(0, 3))}

Return ONLY a JSON array of 5 strings, no markdown, no explanation. Example: ["Question 1?", "Question 2?", ...]`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim()
      .replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();

    const suggestions = JSON.parse(rawText);
    return res.json({ suggestions });
  } catch (err) {
    console.error('Suggest error:', err);
    return res.json({
      suggestions: [
        'Show me the top 5 records by value',
        'What is the trend over time?',
        'Show the distribution as a pie chart',
        'What is the total count?',
        'Show all data in a table'
      ]
    });
  }
});

module.exports = router;
