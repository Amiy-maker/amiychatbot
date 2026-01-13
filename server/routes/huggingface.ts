import { RequestHandler } from "express";

interface HuggingFaceRequest {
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

interface HuggingFaceResponse {
  generated_text?: string;
}

/**
 * Proxy endpoint for Hugging Face Inference API
 * This handles CORS issues by making the request server-side
 */
export const handleHuggingFaceRequest: RequestHandler = async (req, res) => {
  try {
    const apiToken = process.env.VITE_HUGGINGFACE_API_KEY;

    if (!apiToken) {
      return res.status(500).json({
        error: "Hugging Face API token not configured on server",
      });
    }

    const body: HuggingFaceRequest = req.body;

    if (!body.inputs) {
      return res.status(400).json({
        error: "Missing 'inputs' in request body",
      });
    }

    console.log("📤 Proxying request to Hugging Face API...");

    const response = await fetch(
      "https://api-inference.huggingface.co/models/hadadxyz/LiquidAI-LFM2.5-1.2B-Instruct",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("❌ Hugging Face API Error:", errorData);

      if (response.status === 401) {
        return res.status(401).json({
          error: "Invalid Hugging Face API token",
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
            errorData.error?.[0] ||
            errorData.error ||
            "Failed to get response from Hugging Face",
        });
      }
    }

    const result: HuggingFaceResponse[] | HuggingFaceResponse =
      await response.json();

    console.log("✅ Response received from Hugging Face");

    // Forward the response as-is
    return res.json(result);
  } catch (error) {
    console.error("❌ Hugging Face Proxy Error:", error);

    if (error instanceof Error) {
      return res.status(500).json({
        error: error.message,
      });
    }

    return res.status(500).json({
      error: "Failed to connect to Hugging Face service",
    });
  }
};
