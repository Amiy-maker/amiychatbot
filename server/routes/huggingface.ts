import { RequestHandler } from "express";

interface HFRequestBody {
  inputs: string;
  parameters?: {
    max_new_tokens?: number;
    temperature?: number;
    top_p?: number;
    repetition_penalty?: number;
    do_sample?: boolean;
  };
  options?: {
    wait_for_model?: boolean;
  };
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface OpenAIChatResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export const handleHuggingFaceChat: RequestHandler = async (req, res) => {
  try {
    const apiKey = process.env.VITE_HUGGINGFACE_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "VITE_HUGGINGFACE_API_KEY is not configured on the server",
      });
    }

    const body = req.body as HFRequestBody;

    if (!body.inputs) {
      return res.status(400).json({
        error: "Missing 'inputs' field in request body",
      });
    }

    // Set up timeout (30 seconds for AI response)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      // Convert text generation format to OpenAI chat format
      const messages: ChatMessage[] = [
        {
          role: "system",
          content: body.inputs.substring(0, body.inputs.indexOf("User:")),
        },
        {
          role: "user",
          content: body.inputs.substring(body.inputs.indexOf("User:") + 5).trim(),
        },
      ];

      const response = await fetch(
        "https://router.huggingface.co/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "lmsys/vicuna-7b-v1.5",
            messages: messages,
            max_tokens: body.parameters?.max_new_tokens || 256,
            temperature: body.parameters?.temperature || 0.7,
            top_p: body.parameters?.top_p || 0.95,
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as Record<
          string,
          unknown
        >;
        console.error("HuggingFace API Error:", {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });

        if (response.status === 401) {
          return res.status(401).json({
            error: "Invalid HuggingFace API key",
          });
        } else if (response.status === 429) {
          return res.status(429).json({
            error: "Rate limit exceeded. Please wait and try again.",
          });
        } else if (response.status === 503) {
          return res.status(503).json({
            error: "Model is loading or unavailable. Try again in a moment.",
          });
        } else {
          return res.status(response.status).json({
            error:
              (errorData.error as string) ||
              "Failed to get response from HuggingFace",
          });
        }
      }

      const result = (await response.json()) as OpenAIChatResponse;

      if (!result.choices?.[0]?.message?.content) {
        console.error("Unexpected HF response format:", result);
        return res.status(500).json({
          error: "Unexpected response format from HuggingFace",
        });
      }

      const content = result.choices[0].message.content;
      return res.json({ generated_text: content });
    } catch (fetchError) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error) {
        if (fetchError.name === "AbortError") {
          return res.status(504).json({
            error: "Request timeout. The AI model is taking too long to respond.",
          });
        }
        console.error("HuggingFace fetch error:", fetchError.message);
        return res.status(500).json({
          error: "Network error communicating with HuggingFace",
        });
      }

      return res.status(500).json({
        error: "Failed to connect to HuggingFace service",
      });
    }
  } catch (error) {
    console.error("HuggingFace handler error:", error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

export const testHuggingFaceConnection: RequestHandler = async (req, res) => {
  try {
    const apiKey = process.env.VITE_HUGGINGFACE_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        connected: false,
        error: "HuggingFace API key not configured",
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

    try {
      const response = await fetch(
        "https://router.huggingface.co/models/lmsys/vicuna-7b-v1.5",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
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
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("HF API error response:", {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });

        if (response.status === 401) {
          return res.json({
            connected: false,
            error: "Invalid API key. Check VITE_HUGGINGFACE_API_KEY",
          });
        } else if (response.status === 429) {
          return res.json({
            connected: false,
            error: "Rate limited. Try again in a moment.",
          });
        } else if (response.status === 503) {
          return res.json({
            connected: false,
            error: "Model is loading or unavailable.",
          });
        }

        return res.json({
          connected: false,
          error: `API error: ${response.statusText}`,
        });
      }

      return res.json({
        connected: true,
        message: "HuggingFace connection successful!",
      });
    } catch (fetchError) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error) {
        if (fetchError.name === "AbortError") {
          return res.json({
            connected: false,
            error: "HuggingFace API request timeout (15s)",
          });
        }
        return res.json({
          connected: false,
          error: `Connection error: ${fetchError.message}`,
        });
      }

      return res.json({
        connected: false,
        error: "Unknown connection error",
      });
    }
  } catch (error) {
    console.error("HF test handler error:", error);
    return res.json({
      connected: false,
      error: "Internal server error",
    });
  }
};
