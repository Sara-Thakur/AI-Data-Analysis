const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("test");
    console.log("SUCCESS: gemini-1.5-flash is working.");
  } catch (err) {
    console.log("FAILED: gemini-1.5-flash failed:", err.message);
    try {
       const model2 = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
       await model2.generateContent("test");
       console.log("SUCCESS: gemini-1.5-flash-latest is working.");
    } catch (err2) {
       console.log("FAILED: gemini-1.5-flash-latest failed:", err2.message);
    }
  }
}

listModels();
