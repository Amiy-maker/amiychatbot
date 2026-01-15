/**
 * Hugging Face Inference API Integration with Vicuna (Llama 2)
 * Uses free/paid Hugging Face Inference API for contextual conversations
 */

export interface Message {
  role: "user" | "assistant";
  content: string;
}

// System prompt optimized for Vicuna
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
 * Get Hugging Face API token
 */
function getApiToken(): string {
  const token = import.meta.env.VITE_HUGGINGFACE_API_KEY;
  if (!token) {
    throw new Error(
      "VITE_HUGGINGFACE_API_KEY is not set. Please add it to your .env file.",
    );
  }
  return token;
}

/**
 * Build conversation prompt for Vicuna
 * Vicuna expects a specific chat format
 */
function buildVicunaPrompt(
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
 * Call Hugging Face Inference API with Vicuna model
 */
export async function getContextualAIResponse(
  userMessage: string,
  conversationHistory: Message[] = [],
): Promise<string> {
  try {
    const apiToken = getApiToken();

    // Build prompt for Vicuna
    const prompt = buildVicunaPrompt(userMessage, conversationHistory);

    console.log("📤 Sending to Hugging Face Inference API...");
    console.log(`Context: ${conversationHistory.length} previous messages`);

    // Set up timeout (30 seconds for AI response)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(
        "https://api-inference.huggingface.co/models/lmsys/vicuna-7b-v1.5",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: {
              max_new_tokens: 256, // Keep responses reasonable
              temperature: 0.7, // Balance between creative and consistent
              top_p: 0.95,
              repetition_penalty: 1.2,
              do_sample: true,
            },
            options: {
              wait_for_model: true, // Wait if model is loading
            },
          }),
          signal: controller.signal,
        },
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("❌ Hugging Face API Error:", errorData);

        if (response.status === 401) {
          throw new Error(
            "Invalid Hugging Face API token. Check VITE_HUGGINGFACE_API_KEY.",
          );
        } else if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please wait and try again.");
        } else if (response.status === 503) {
          throw new Error(
            "Model is loading or unavailable. Try again in a moment.",
          );
        } else {
          throw new Error(
            (errorData as Record<string, unknown>).error?.[0] ||
              (errorData as Record<string, unknown>).error ||
              "Failed to get response from Hugging Face",
          );
        }
      }

      const result = await response.json();

      // Handle different response formats from HF API
      let content = "";

      if (Array.isArray(result)) {
        // Standard response format: array of objects
        if (result[0]?.generated_text) {
          content = result[0].generated_text;
        }
      } else if ((result as Record<string, unknown>).generated_text) {
        // Alternative format
        content = (result as Record<string, unknown>).generated_text as string;
      }

      if (!content) {
        console.error("Unexpected HF response format:", result);
        throw new Error("Unexpected response format from Hugging Face");
      }

      // Extract only the assistant's response (remove the prompt we sent)
      const assistantStart = content.lastIndexOf("Assistant:");
      if (assistantStart !== -1) {
        content = content
          .substring(assistantStart + "Assistant:".length)
          .trim();
      }

      // Clean up the response
      content = content.replace(/\n$/, "").trim();

      console.log("✅ Response received from Hugging Face");
      return content;
    } catch (fetchError) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error) {
        if (fetchError.name === "AbortError") {
          throw new Error(
            "Request timeout. The AI model is taking too long to respond.",
          );
        }
        throw fetchError;
      }
      throw new Error("Network error communicating with Hugging Face");
    }
  } catch (error) {
    console.error("❌ Hugging Face Service Error:", error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to connect to Hugging Face service");
  }
}

/**
 * Test Hugging Face connection with better error handling
 */
export async function testHuggingFaceConnection(): Promise<boolean> {
  try {
    const apiToken = getApiToken();

    if (!apiToken) {
      console.error("❌ HuggingFace API key not configured");
      return false;
    }

    console.log("🔍 Testing Hugging Face Inference API connection...");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

    try {
      const response = await fetch(
        "https://api-inference.huggingface.co/models/lmsys/vicuna-7b-v1.5",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: "Say hello",
            parameters: {
              max_new_tokens: 10,
            },
            options: {
              wait_for_model: true,
            },
          }),
          signal: controller.signal,
        },
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("❌ HF API error response:", {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });

        if (response.status === 401) {
          console.error("⚠️ Invalid API key. Check VITE_HUGGINGFACE_API_KEY");
        } else if (response.status === 429) {
          console.error("⚠️ Rate limited. Try again in a moment.");
        } else if (response.status === 503) {
          console.error("⚠️ Model is loading or unavailable.");
        }

        return false;
      }

      console.log("✅ Hugging Face connection successful!");
      return true;
    } catch (fetchError) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error) {
        if (fetchError.name === "AbortError") {
          console.error("❌ HuggingFace API request timeout (15s)");
        } else {
          console.error("❌ HF connection error:", fetchError.message);
        }
      } else {
        console.error("❌ HF connection error:", fetchError);
      }

      // Provide helpful debugging info
      console.info("💡 Debugging tips:");
      console.info("  1. Check that VITE_HUGGINGFACE_API_KEY is set correctly");
      console.info(
        "  2. Verify the API key hasn't expired at https://huggingface.co/settings/tokens",
      );
      console.info("  3. Check your network connection");
      console.info("  4. Try again in a moment (model might be loading)");
      console.info("  5. As a fallback, you can use OpenAI instead");

      return false;
    }
  } catch (error) {
    console.error("❌ HF connection test error:", error);
    return false;
  }
}

/**
 * List available Vicuna model options
 */
export const AVAILABLE_MODELS = {
  "vicuna-7b": {
    id: "lmsys/vicuna-7b-v1.5",
    name: "Vicuna 7B",
    description: "Fastest, lower quality",
    memory: "6GB",
  },
  "vicuna-13b": {
    id: "lmsys/vicuna-13b-v1.5",
    name: "Vicuna 13B",
    description: "Balanced speed & quality",
    memory: "13GB",
  },
  "vicuna-33b": {
    id: "lmsys/vicuna-33b-v1.5",
    name: "Vicuna 33B",
    description: "Highest quality, slower",
    memory: "24GB",
  },
};
