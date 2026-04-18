require('dotenv').config();
const express = require('express');
const cors = require('cors');
const analyzeRoute = require('./routes/analyze');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*', methods: '*', allowedHeaders: '*' }));

app.use(express.json({ limit: '10mb' }));

app.use('/api', analyzeRoute);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Labmentix AI Analyst API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Labmentix backend running on http://localhost:${PORT}`);
});
