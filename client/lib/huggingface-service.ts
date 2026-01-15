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
 * Call Hugging Face Inference API through backend proxy
 */
export async function getContextualAIResponse(
  userMessage: string,
  conversationHistory: Message[] = [],
): Promise<string> {
  try {
    // Build prompt for Vicuna
    const prompt = buildVicunaPrompt(userMessage, conversationHistory);

    console.log("📤 Sending to AI backend...");
    console.log(`Context: ${conversationHistory.length} previous messages`);

    // Set up timeout (30 seconds for AI response)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch("/api/huggingface/chat", {
        method: "POST",
        headers: {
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
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as Record<
          string,
          unknown
        >;
        console.error("❌ Backend API Error:", errorData);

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
            (errorData.error as string) ||
              "Failed to get response from AI service",
          );
        }
      }

      const result = (await response.json()) as Record<string, unknown>;
      const content = result.generated_text as string;

      if (!content) {
        console.error("Unexpected API response format:", result);
        throw new Error("Unexpected response format from AI service");
      }

      // Extract only the assistant's response (remove the prompt we sent)
      const assistantStart = content.lastIndexOf("Assistant:");
      if (assistantStart !== -1) {
        return content.substring(assistantStart + "Assistant:".length).trim();
      }

      console.log("✅ Response received from AI service");
      return content.replace(/\n$/, "").trim();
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
      throw new Error("Network error communicating with AI service");
    }
  } catch (error) {
    console.error("❌ AI Service Error:", error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to connect to AI service");
  }
}

/**
 * Test Hugging Face connection through backend proxy
 */
export async function testHuggingFaceConnection(): Promise<boolean> {
  try {
    console.log("🔍 Testing AI service connection...");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

    try {
      const response = await fetch("/api/huggingface/test", {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as Record<
          string,
          unknown
        >;
        console.error("❌ Test API error response:", {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });
        return false;
      }

      const result = (await response.json()) as Record<string, unknown>;

      if (result.connected) {
        console.log("✅ AI service connection successful!");
        return true;
      } else {
        console.error("❌ AI service test failed:", result.error);
        console.info("💡 Debugging tips:");
        console.info(
          "  1. Check that VITE_HUGGINGFACE_API_KEY is configured on the server",
        );
        console.info(
          "  2. Verify the API key hasn't expired at https://huggingface.co/settings/tokens",
        );
        console.info("  3. Check your network connection");
        console.info("  4. Try again in a moment (model might be loading)");
        return false;
      }
    } catch (fetchError) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error) {
        if (fetchError.name === "AbortError") {
          console.error("❌ AI service request timeout (15s)");
        } else {
          console.error("❌ Connection error:", fetchError.message);
        }
      } else {
        console.error("❌ Connection error:", fetchError);
      }

      return false;
    }
  } catch (error) {
    console.error("❌ Connection test error:", error);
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
