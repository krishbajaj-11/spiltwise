// test-gemini-models.js
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// List of common Gemini model names to test
const modelsToTest = [
  "gemini-pro",
  "gemini-1.5-pro",
  "gemini-1.5-pro-latest",
  "gemini-1.5-flash",
  "gemini-1.5-flash-latest",
  "gemini-1.5-flash-8b",
  "gemini-1.5-flash-8b-latest",
  "gemini-2.0-flash-exp",
];

async function testModel(modelName) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    
    // Try to generate a simple response
    const result = await model.generateContent("Say 'hello'");
    const response = await result.response;
    const text = response.text();
    
    return { success: true, response: text };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function findWorkingModels() {
  console.log("🔍 Testing Gemini models...\n");
  console.log("This may take a minute...\n");

  const results = [];

  for (const modelName of modelsToTest) {
    process.stdout.write(`Testing "${modelName}"... `);
    
    const result = await testModel(modelName);
    
    if (result.success) {
      console.log("✅ WORKS!");
      results.push({ model: modelName, works: true });
    } else {
      console.log("❌ Failed");
      results.push({ model: modelName, works: false, error: result.error });
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log("📋 SUMMARY");
  console.log("=".repeat(60) + "\n");

  const workingModels = results.filter(r => r.works);
  const failedModels = results.filter(r => !r.works);

  if (workingModels.length > 0) {
    console.log("✅ Working models:");
    workingModels.forEach(r => {
      console.log(`   "${r.model}"`);
    });
  } else {
    console.log("❌ No working models found!");
  }

  if (failedModels.length > 0) {
    console.log("\n❌ Failed models:");
    failedModels.forEach(r => {
      console.log(`   "${r.model}"`);
      console.log(`      Error: ${r.error.substring(0, 100)}...`);
    });
  }

  console.log("\n" + "=".repeat(60));
  console.log("💡 Use one of the working model names in your code!");
  console.log("=".repeat(60));
}

findWorkingModels();