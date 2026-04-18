const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function listAllModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Use the base fetch/auth to list models if possible, or use the SDK's built-in listModels
    // Note: genAI.listModels() is not a standard method in older SDK versions, 
    // but in newer ones it might be. Let's try to fetch via REST as a fallback.
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    
    if (data.models) {
      console.log("AVAILABLE MODELS:");
      data.models.forEach(m => console.log(`- ${m.name} (${m.displayName})`));
    } else {
      console.log("No models found or error:", JSON.stringify(data));
    }
  } catch (err) {
    console.error("Error:", err.message);
  }
}

listAllModels();
