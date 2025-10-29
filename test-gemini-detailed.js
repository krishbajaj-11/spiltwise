// test-gemini-detailed.js
require("dotenv").config({ path: ".env.local" });
const { GoogleGenerativeAI } = require("@google/generative-ai");

const API_KEY = process.env.GEMINI_API_KEY;

console.log("✅ API Key loaded successfully\n");

const genAI = new GoogleGenerativeAI(API_KEY);

const modelsToTest = [
  "gemini-pro",
  "gemini-1.5-pro",
  "gemini-1.5-flash",
  "gemini-1.5-flash-8b",
  "gemini-2.0-flash-exp",
];

async function testModel(modelName) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent("Say hello");
    const response = await result.response;
    const text = response.text();
    return { success: true, response: text };
  } catch (error) {
    // Extract more details from error
    let errorDetails = error.message;
    
    if (error.response) {
      errorDetails += `\nStatus: ${error.response.status}`;
    }
    
    if (error.message.includes("[404 Not Found]")) {
      errorDetails = "404 - Model not found or not available for your API key";
    } else if (error.message.includes("[403")) {
      errorDetails = "403 - API key doesn't have permission";
    } else if (error.message.includes("[400")) {
      errorDetails = "400 - Bad request";
    }
    
    return { success: false, error: errorDetails };
  }
}

async function findWorkingModels() {
  console.log("🔍 Testing Gemini models (this may take 30-60 seconds)...\n");

  const results = [];

  for (const modelName of modelsToTest) {
    process.stdout.write(`Testing "${modelName}"... `);
    
    const result = await testModel(modelName);
    
    if (result.success) {
      console.log("✅ WORKS!");
      console.log(`   Response: "${result.response.substring(0, 50)}..."`);
      results.push({ model: modelName, works: true });
    } else {
      console.log("❌ Failed");
      console.log(`   Error: ${result.error}`);
      results.push({ model: modelName, works: false });
    }
    
    console.log(""); // blank line
  }

  console.log("=".repeat(60));
  const working = results.filter(r => r.works);
  
  if (working.length > 0) {
    console.log("\n✅ WORKING MODELS - Use any of these:");
    working.forEach(r => console.log(`   "${r.model}"`));
  } else {
    console.log("\n❌ No models worked. Possible issues:");
    console.log("   1. API key may not have Gemini API enabled");
    console.log("   2. You may need to enable the Generative Language API");
    console.log("   3. Try generating a new API key at: https://aistudio.google.com/app/apikey");
  }
  console.log("=".repeat(60));
}

findWorkingModels();