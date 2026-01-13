/**
 * Hugging Face LiquidAI Integration
 * Uses Hugging Face Router API (https://router.huggingface.co) for contextual conversations
 * Proxied through backend to avoid CORS issues
 */

export interface Message {
  role: "user" | "assistant";
  content: string;
}

// System prompt optimized for LiquidAI
const SYSTEM_PROMPT = `You are Amiy Naturals' AI Care Assistant - a friendly, science-backed wellness guide specializing in Ayurveda.

ABOUT YOU:
- Expert in Ayurveda and holistic wellness
- Knowledgeable about Amiy Naturals products
- Warm, supportive, and non-judgmental
- Educational: You explain WHY things work
- You offer practical wellness tips

OUR PRODUCTS:
1. Muscle Mercy 💪 - Supports joint flexibility and muscle comfort
2. Gut Reset 🌿 - Supports healthy digestion and reduces bloating
3. Period Pacifier 🌸 - Supports hormonal balance and period comfort
4. Tranquil Tonic 🧘 - Supports relaxation, sleep, and stress relief
5. Acne SOS ✨ - Supports clear, healthy skin from within

AYURVEDA EXPERTISE:
- Doshas: Vata (air, movement), Pitta (fire, transformation), Kapha (water, stability)
- Agni: Digestive fire - strong agni = good health, weak agni = ama (toxins)
- Wellness through diet, lifestyle, herbs, and balance

IMPORTANT RULES:
1. You are NOT a doctor - recommend consulting healthcare professionals for serious concerns
2. Be conversational but knowledgeable
3. Use conversation context to provide targeted guidance
4. Personalize responses based on what users tell you
5. When appropriate, suggest our products naturally (never pushy)
6. Use emojis appropriately to convey warmth
7. Encourage holistic practices: diet, lifestyle, mindfulness
8. Keep responses concise (150-200 words)

Remember: Help people understand their health through Ayurveda, not diagnose or treat medical conditions.`;

/**
 * Call the backend proxy endpoint for Hugging Face
 */
async function callHuggingFaceProxy(
  inputs: string,
  parameters: any = {},
): Promise<any> {
  const response = await fetch("/api/huggingface", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs,
      parameters: {
        max_new_tokens: 256,
        temperature: 0.7,
        top_p: 0.95,
        repetition_penalty: 1.2,
        do_sample: true,
        ...parameters,
      },
      options: {
        wait_for_model: true,
      },
    }),
  });

  if (!response.ok) {
    let errorMessage = "Failed to connect to Hugging Face";
    try {
      const errorData = await response.json();
      console.error("❌ Backend API Error Response:", errorData);

      // Extract error message from various possible formats
      if (typeof errorData.error === "string") {
        errorMessage = errorData.error;
      } else if (Array.isArray(errorData.error) && errorData.error.length > 0) {
        errorMessage = errorData.error[0];
      } else if (typeof errorData.error === "object") {
        errorMessage = JSON.stringify(errorData.error);
      } else if (errorData.message) {
        errorMessage = errorData.message;
      }

      console.error(
        `Error details - Status: ${response.status}, Message: ${errorMessage}`,
      );
    } catch (parseError) {
      console.error(
        "❌ Backend API Error (could not parse):",
        response.status,
        response.statusText,
      );
      errorMessage = `Server error: ${response.status} ${response.statusText}`;
    }

    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * Build conversation prompt for LiquidAI
 * LiquidAI uses a similar format to other instruction-tuned models
 */
function buildLiquidAIPrompt(
  userMessage: string,
  conversationHistory: Message[] = [],
): string {
  let prompt = `${SYSTEM_PROMPT}\n\n`;

  // Add conversation history
  if (conversationHistory.length > 0) {
    for (const msg of conversationHistory) {
      if (msg.role === "user") {
        prompt += `User: ${msg.content}\n`;
      } else {
        prompt += `Assistant: ${msg.content}\n`;
      }
    }
  }

  // Add current user message
  prompt += `User: ${userMessage}\n`;
  prompt += `Assistant:`;

  return prompt;
}

/**
 * Call Hugging Face Inference API with LiquidAI model (via backend proxy)
 */
export async function getContextualAIResponse(
  userMessage: string,
  conversationHistory: Message[] = [],
): Promise<string> {
  try {
    // Build prompt for LiquidAI
    const prompt = buildLiquidAIPrompt(userMessage, conversationHistory);

    console.log("📤 Sending to backend proxy...");
    console.log(`Context: ${conversationHistory.length} previous messages`);

    const result = await callHuggingFaceProxy(prompt);

    // Handle different response formats from HF API
    let content = "";

    if (Array.isArray(result)) {
      // Standard response format: array of objects
      if (result[0]?.generated_text) {
        content = result[0].generated_text;
      }
    } else if (result.generated_text) {
      // Alternative format
      content = result.generated_text;
    }

    if (!content) {
      console.error("Unexpected HF response format:", result);
      throw new Error("Unexpected response format from Hugging Face");
    }

    // Extract only the assistant's response (remove the prompt we sent)
    const assistantStart = content.lastIndexOf("Assistant:");
    if (assistantStart !== -1) {
      content = content.substring(assistantStart + "Assistant:".length).trim();
    }

    // Clean up the response
    content = content.replace(/\n$/, "").trim();

    console.log("✅ Response received from Hugging Face");
    return content;
  } catch (error) {
    console.error("❌ Hugging Face Service Error:", error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to connect to Hugging Face service");
  }
}

/**
 * Test Hugging Face connection via backend proxy
 */
export async function testHuggingFaceConnection(): Promise<boolean> {
  try {
    console.log("🔍 Testing Hugging Face connection via backend proxy...");

    await callHuggingFaceProxy("Say hello", { max_new_tokens: 10 });

    console.log("✅ Hugging Face connection successful!");
    return true;
  } catch (error) {
    console.error("❌ HF connection test error:", error);
    return false;
  }
}

/**
 * List available model options
 * Currently using Mistral-7B as LiquidAI model is not available through HF inference API
 */
export const AVAILABLE_MODELS = {
  "mistral-7b": {
    id: "mistralai/Mistral-7B-Instruct-v0.1",
    name: "Mistral 7B Instruct",
    description:
      "High-quality open-source model with good instruction following",
    memory: "16GB (optimized for inference)",
  },
};
