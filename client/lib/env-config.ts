/**
 * Environment Configuration
 * Centralized access to all environment variables
 * Variables are prefixed with VITE_ to be accessible in the client
 */

export const envConfig = {
  // Supabase Configuration
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || "",
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
  },

  // AI Services Configuration
  huggingface: {
    apiKey: import.meta.env.VITE_HUGGINGFACE_API_KEY || "",
    model: import.meta.env.VITE_HUGGINGFACE_MODEL || "google/flan-t5-large",
  },

  openai: {
    apiKey: import.meta.env.VITE_OPENAI_API_KEY || "",
  },

  // Shopify Configuration
  shopify: {
    storeDomain: import.meta.env.VITE_SHOPIFY_STORE_DOMAIN || "",
  },

  // Admin & Support Configuration
  admin: {
    emails: (import.meta.env.VITE_ADMIN_EMAILS || "")
      .split(",")
      .filter(Boolean),
  },

  support: {
    email: import.meta.env.VITE_SUPPORT_EMAIL || "support@mayinbrands.com",
    phone: import.meta.env.VITE_SUPPORT_PHONE || "",
    hours: import.meta.env.VITE_SUPPORT_HOURS || "",
  },

  // Human Agent Configuration
  humanAgent: {
    availableHours: import.meta.env.VITE_HUMAN_AGENT_AVAILABLE_HOURS || "10-17",
    timezone: import.meta.env.VITE_HUMAN_AGENT_TIMEZONE || "Asia/Kolkata",
  },

  // Application Configuration
  app: {
    url: import.meta.env.VITE_APP_URL || "http://localhost:3000",
  },

  // Utility methods for validation
  isProduction: import.meta.env.MODE === "production",
  isDevelopment: import.meta.env.MODE === "development",
};

/**
 * Validate that required environment variables are set
 * @throws {Error} If required variables are missing
 */
export function validateEnv() {
  const errors: string[] = [];

  if (!envConfig.supabase.url) {
    errors.push("VITE_SUPABASE_URL is not set");
  }
  if (!envConfig.supabase.anonKey) {
    errors.push("VITE_SUPABASE_ANON_KEY is not set");
  }

  if (!envConfig.huggingface.apiKey && !envConfig.openai.apiKey) {
    errors.push(
      "At least one AI service must be configured: VITE_HUGGINGFACE_API_KEY or VITE_OPENAI_API_KEY",
    );
  }

  if (errors.length > 0) {
    console.error("❌ Environment configuration errors:");
    errors.forEach((error) => console.error(`  - ${error}`));
    throw new Error("Environment validation failed: " + errors.join(", "));
  }

  console.log("✅ Environment configuration validated successfully");
}

/**
 * Log current environment configuration (without secrets)
 */
export function logEnvConfig() {
  console.log("📋 Environment Configuration:", {
    mode: import.meta.env.MODE,
    supabase: {
      url: envConfig.supabase.url ? "✓ configured" : "✗ not set",
    },
    ai: {
      huggingface: envConfig.huggingface.apiKey ? "✓ configured" : "✗ not set",
      openai: envConfig.openai.apiKey ? "✓ configured" : "✗ not set",
    },
    shopify: {
      storeDomain: envConfig.shopify.storeDomain ? "✓ configured" : "✗ not set",
    },
    support: {
      email: envConfig.support.email,
      phone: envConfig.support.phone,
    },
  });
}
