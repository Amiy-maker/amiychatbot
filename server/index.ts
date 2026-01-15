import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  handleHuggingFaceChat,
  testHuggingFaceConnection,
} from "./routes/huggingface";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // HuggingFace API proxy endpoints
  app.post("/api/huggingface/chat", handleHuggingFaceChat);
  app.get("/api/huggingface/test", testHuggingFaceConnection);

  // Configuration status endpoint (development only)
  app.get("/api/config-status", (_req, res) => {
    const isDev = process.env.NODE_ENV !== "production";

    // Only expose configuration status in development
    if (isDev) {
      res.json({
        environment: process.env.NODE_ENV || "development",
        supabase: {
          url: process.env.VITE_SUPABASE_URL ? "✓ configured" : "✗ not set",
          anonKey: process.env.VITE_SUPABASE_ANON_KEY
            ? "✓ configured"
            : "✗ not set",
          serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY
            ? "✓ configured"
            : "✗ not set",
        },
        ai: {
          huggingface: process.env.VITE_HUGGINGFACE_API_KEY
            ? "✓ configured"
            : "✗ not set",
          openai: process.env.VITE_OPENAI_API_KEY
            ? "✓ configured"
            : "✗ not set",
        },
        shopify: {
          storeDomain: process.env.VITE_SHOPIFY_STORE_DOMAIN
            ? "✓ configured"
            : "✗ not set",
          adminToken: process.env.SHOPIFY_ADMIN_API_TOKEN
            ? "✓ configured"
            : "✗ not set",
        },
        gmail: {
          user: process.env.GMAIL_USER ? "✓ configured" : "✗ not set",
          appPassword: process.env.GMAIL_APP_PASSWORD
            ? "✓ configured"
            : "✗ not set",
        },
        admin: {
          emails: process.env.VITE_ADMIN_EMAILS ? "✓ configured" : "✗ not set",
        },
        support: {
          email: process.env.VITE_SUPPORT_EMAIL || "not set",
          phone: process.env.VITE_SUPPORT_PHONE ? "✓ configured" : "✗ not set",
          hours: process.env.VITE_SUPPORT_HOURS ? "✓ configured" : "✗ not set",
        },
      });
    } else {
      // In production, don't expose configuration details
      res.json({ message: "Configuration status not available in production" });
    }
  });

  return app;
}
