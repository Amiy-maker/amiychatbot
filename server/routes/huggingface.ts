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
    const apiToken = process.env.VITE_HUGGINGFACE_API_KEY?.trim();

    if (!apiToken) {
      console.error("❌ VITE_HUGGINGFACE_API_KEY not configured");
      return res.status(500).json({
        error: "Hugging Face API token not configured on server",
      });
    }

    console.log("✅ Using Hugging Face API token from environment");

    const body: HuggingFaceRequest = req.body;

    if (!body.inputs) {
      return res.status(400).json({
        error: "Missing 'inputs' in request body",
      });
    }

    console.log("📤 Proxying request to Hugging Face Inference API...");
    console.log(`📝 Input length: ${body.inputs.length} characters`);
    console.log(`📊 Parameters:`, body.parameters);

    // Try the deprecated inference endpoint - may still work
    const response = await fetch(
      "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.1",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    // If we get the deprecation message, provide clear guidance
    if (!response.ok && response.status === 410) {
      console.log(
        "⚠️  Old API endpoint deprecated. Router endpoints are returning 404.",
      );
      console.log(
        "ℹ️  LiquidAI model and standard Mistral may not be available through HF inference.",
      );
      console.log(
        "ℹ️  Consider using Supabase for backend or setting up a dedicated HF Inference Endpoint.",
      );
    }

    if (!response.ok) {
      let errorData: any = {};
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: `HTTP ${response.status}` };
      }

      let errorMessage = `Failed to get response from Hugging Face (HTTP ${response.status})`;

      // Extract error message from various possible formats
      if (typeof errorData.error === "string") {
        errorMessage = errorData.error;
      } else if (Array.isArray(errorData.error) && errorData.error.length > 0) {
        errorMessage = String(errorData.error[0]);
      } else if (typeof errorData.error === "object") {
        errorMessage = JSON.stringify(errorData.error);
      } else if (errorData.message) {
        errorMessage = String(errorData.message);
      }

      console.error("❌ Hugging Face API Error:", {
        status: response.status,
        message: errorMessage,
        fullResponse: errorData,
      });

      if (response.status === 401) {
        return res.status(401).json({
          error: "Invalid Hugging Face API token. Check your configuration.",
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
          error: String(errorMessage),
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
