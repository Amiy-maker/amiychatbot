/**
 * Quick test to verify Hugging Face Vicuna integration
 * Run this in browser console or component to check setup
 */

import {
  testHuggingFaceConnection,
  getContextualAIResponse,
} from "./huggingface-service";

export async function testVicunaSetup() {
  console.log("🧪 Testing Vicuna + Hugging Face Setup...\n");

  try {
    // Test 1: API Key presence
    console.log("1️⃣ Checking API Key...");
    const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
    if (!apiKey) {
      console.error("❌ API Key not found in environment");
      return false;
    }
    console.log("✅ API Key found:", apiKey.substring(0, 10) + "...");

    // Test 2: Connection test
    console.log("\n2️⃣ Testing Hugging Face connection...");
    const connected = await testHuggingFaceConnection();
    if (!connected) {
      console.error("❌ Connection test failed");
      return false;
    }
    console.log("✅ Hugging Face connection successful!");

    // Test 3: Simple response
    console.log("\n3️⃣ Testing Vicuna response...");
    const response = await getContextualAIResponse("Hello, what is Ayurveda?");
    console.log("✅ Vicuna response received:");
    console.log(response);

    console.log("\n🎉 All tests passed! Vicuna is ready to use.");
    return true;
  } catch (error) {
    console.error("❌ Setup test failed:", error);
    if (error instanceof Error) {
      console.error("Error message:", error.message);
    }
    return false;
  }
}

// Export for testing
export default testVicunaSetup;
