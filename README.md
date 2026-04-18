# AI Data Analyst Dashboard

A premium, AI-powered dashboard that transforms raw CSV data into interactive visualizations and insights using Natural Language.

## Features
- **CSV Data Upload**: Parse and preview datasets instantly.
- **AI-Powered Queries**: Ask questions in plain English (e.g., "What are my top 5 categories by revenue?").
- **Dynamic Charting**: Automatically renders Bar, Line, or Pie charts based on query context.
- **Narrative Insights**: AI-generated text summaries explaining the key takeaways from the data.
- **Modern UI**: Dark mode, glassmorphism, and smooth animations powered by Tailwind CSS and Framer Motion.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Recharts, Framer Motion, Axios, PapaParse.
- **Backend**: Node.js, Express, Google Gemini AI (gemini-1.5-flash).

## Setup Instructions

### 1. Prerequisites
- Node.js installed.
- A Google Gemini API Key. [Get one here](https://aistudio.google.com/app/apikey).

### 2. Backend Setup
1. Navigate to the `backend` folder.
2. Open the `.env` file.
3. Replace `your_gemini_api_key_here` with your actual Gemini API Key.
4. Run:
   ```bash
   npm install
   npm start
   ```

### 3. Frontend Setup
1. Navigate to the `frontend` folder.
2. Run:
   ```bash
   npm install
   npm run dev
   ```

### 4. Usage
1. Open the frontend URL (usually `http://localhost:5173`).
2. Upload the provided `sample_sales_data.csv`.
3. Start asking questions in the chat box!

## Example Queries
- "Show me the distribution of revenue across categories as a pie chart"
- "Top 5 products by quantity"
- "What is the trend of revenue over time?"
- "Show me all furniture sales in the East region"
- "What is the average revenue per product?"
