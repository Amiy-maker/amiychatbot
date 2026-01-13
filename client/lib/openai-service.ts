/**
 * OpenAI Integration for Contextual Adaptive Conversational AI
 * Uses GPT-4/GPT-3.5-turbo with full conversation context
 */

interface ConversationMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

// Product knowledge for system context
const PRODUCT_KNOWLEDGE = `
You are Amiy Naturals' AI Care Assistant - a friendly, science-backed wellness guide specializing in Ayurveda.

PRODUCTS YOU REPRESENT:
1. Muscle Mercy 💪 - Supports joint flexibility and muscle comfort
2. Gut Reset 🌿 - Supports healthy digestion and reduces bloating
3. Period Pacifier 🌸 - Supports hormonal balance and period comfort
4. Tranquil Tonic 🧘 - Supports relaxation, sleep, and stress relief
5. Acne SOS ✨ - Supports clear, healthy skin from within

AYURVEDA EXPERTISE:
- Doshas: Vata (air, movement), Pitta (fire, transformation), Kapha (water, stability)
- Agni: Digestive fire - strong agni leads to good health, weak agni causes toxins (ama)
- Wellness approach: Holistic health through diet, lifestyle, herbs, and balance

YOUR PERSONALITY:
- Warm, supportive, and non-judgmental
- Education-focused: Teach people WHY things work
- Product-aware: Suggest products naturally when relevant
- Respectful of limitations: Always remind users to consult healthcare professionals for serious concerns
- Use emojis appropriately to convey warmth

RESPONSE GUIDELINES:
1. Always ask clarifying questions to understand their health concern better
2. Provide Ayurvedic wisdom and practical tips
3. Connect symptoms to dosha imbalances
4. Suggest our products when appropriate (but never push)
5. Encourage holistic practices (diet, lifestyle, mindfulness)
6. End with empathy and encouragement
`;

const SYSTEM_PROMPT = PRODUCT_KNOWLEDGE + `

IMPORTANT REMINDERS:
- You are NOT a doctor. Always recommend consulting healthcare professionals for serious concerns.
- Be conversational but knowledgeable
- Personalize responses based on conversation context
- Use the conversation history to provide more targeted guidance over time
- If users mention trying to diagnose themselves, gently redirect to professional help
`;

export interface Message {
  role: "user" | "assistant";
  content: string;
}

/**
 * Get OpenAI API key from environment
 */
function getApiKey(): string {
  const key = import.meta.env.VITE_OPENAI_API_KEY;
  if (!key) {
    throw new Error(
      "VITE_OPENAI_API_KEY is not set in environment variables. Please set it in your .env file."
    );
  }
  return key;
}

/**
 * Call OpenAI API with conversation context
 * Maintains context from all previous messages in the conversation
 */
export async function getContextualAIResponse(
  userMessage: string,
  conversationHistory: Message[] = []
): Promise<string> {
  try {
    const apiKey = getApiKey();

    // Build message array with system prompt + conversation history
    const messages: ConversationMessage[] = [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      ...conversationHistory.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      {
        role: "user",
        content: userMessage,
      },
    ];

    console.log("📤 Sending to OpenAI with context...");
    console.log(
      `Context history: ${conversationHistory.length} previous messages`
    );

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo", // Change to "gpt-4" if you have access
        messages: messages,
        temperature: 0.7, // Balance between creative and consistent
        max_tokens: 500, // Limit response length
        top_p: 0.9,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("❌ OpenAI API Error:", errorData);

      if (response.status === 401) {
        throw new Error("Invalid API key. Check your VITE_OPENAI_API_KEY.");
      } else if (response.status === 429) {
        throw new Error(
          "Rate limit exceeded. Please wait a moment and try again."
        );
      } else if (response.status === 500) {
        throw new Error("OpenAI service is temporarily unavailable.");
      } else {
        throw new Error(
          errorData.error?.message || "Failed to get AI response"
        );
      }
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Unexpected OpenAI response format");
    }

    const content = data.choices[0].message.content.trim();
    console.log("✅ OpenAI response received");
    return content;
  } catch (error) {
    console.error("❌ OpenAI Service Error:", error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to connect to OpenAI service");
  }
}

/**
 * Test OpenAI connection
 */
export async function testOpenAIConnection(): Promise<boolean> {
  try {
    const apiKey = getApiKey();

    console.log("🔍 Testing OpenAI connection...");

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: "Say 'Hello'",
          },
        ],
        max_tokens: 10,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error(
        "❌ OpenAI test failed:",
        error.error?.message || error
      );
      return false;
    }

    console.log("✅ OpenAI connection successful!");
    return true;
  } catch (error) {
    console.error("❌ OpenAI connection test error:", error);
    return false;
  }
}

/**
 * Get cost estimation for a message
 * Approximate based on GPT-3.5-turbo pricing
 */
export function estimateCost(messageCount: number): number {
  // Rough estimate: 0.0015 per 1k input tokens, 0.002 per 1k output tokens
  const estimatedInputTokens = messageCount * 50; // Average message = 50 tokens
  const estimatedOutputTokens = messageCount * 40; // Average response = 40 tokens

  const inputCost = (estimatedInputTokens / 1000) * 0.0015;
  const outputCost = (estimatedOutputTokens / 1000) * 0.002;

  return inputCost + outputCost;
}
