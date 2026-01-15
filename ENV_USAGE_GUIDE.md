# Environment Configuration Usage Guide

This guide shows developers how to use environment variables throughout the application.

## Overview

Environment configuration is centralized in `client/lib/env-config.ts` and `process.env` for backend code.

## Client-Side Usage (React)

### Importing Configuration

```typescript
import { envConfig } from "@/lib/env-config";
```

### Accessing Configuration

#### Supabase Configuration
```typescript
// Access Supabase credentials
const supabaseUrl = envConfig.supabase.url;
const supabaseAnonKey = envConfig.supabase.anonKey;

// These are already used in client/lib/supabase.ts
import { supabase } from "@/lib/supabase";
```

#### AI Services Configuration
```typescript
// HuggingFace configuration
const hfApiKey = envConfig.huggingface.apiKey;
const hfModel = envConfig.huggingface.model; // "google/flan-t5-large"

// Example: Use in a custom AI service
if (envConfig.huggingface.apiKey) {
  // HuggingFace is configured
}

// OpenAI configuration
const openaiKey = envConfig.openai.apiKey;
if (envConfig.openai.apiKey) {
  // OpenAI is available
}
```

#### Support Information
```typescript
// Access support contact information
const supportEmail = envConfig.support.email;        // "support@mayinbrands.com"
const supportPhone = envConfig.support.phone;        // "+91-9039075533"
const supportHours = envConfig.support.hours;        // "Monday-Friday, 9 AM - 5 PM IST"

// Use in a contact component
<ContactCard 
  email={envConfig.support.email}
  phone={envConfig.support.phone}
  hours={envConfig.support.hours}
/>
```

#### Human Agent Information
```typescript
// Access human agent availability
const availableHours = envConfig.humanAgent.availableHours; // "10-17"
const timezone = envConfig.humanAgent.timezone;             // "Asia/Kolkata"

// Use to determine if human agent is available
function isHumanAgentAvailable() {
  const now = new Date();
  const [startHour, endHour] = envConfig.humanAgent.availableHours
    .split('-')
    .map(Number);
  
  return now.getHours() >= startHour && now.getHours() < endHour;
}
```

#### Admin Information
```typescript
// Access admin emails
const adminEmails = envConfig.admin.emails; // ["ritvik@mayinbrands.com", "mohit@mayinbrands.com"]

// Use to filter admin-only features
const isAdmin = (userEmail: string) => envConfig.admin.emails.includes(userEmail);
```

#### Shopify Configuration
```typescript
// Access Shopify store configuration
const shopifyDomain = envConfig.shopify.storeDomain; // "c30a6c-57.myshopify.com"

// Use when creating Shopify API client
if (envConfig.shopify.storeDomain) {
  // Initialize Shopify integration
}
```

#### Application Configuration
```typescript
// Access app URL
const appUrl = envConfig.app.url; // "http://localhost:3000" or production URL
```

### Complete Example Component

```typescript
import { useEffect, useState } from "react";
import { envConfig } from "@/lib/env-config";
import { supabase } from "@/lib/supabase";

export function SupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isHumanAvailable, setIsHumanAvailable] = useState(false);

  useEffect(() => {
    // Check if human agent is available
    const now = new Date();
    const [startHour, endHour] = envConfig.humanAgent.availableHours
      .split('-')
      .map(Number);
    
    const available = 
      now.getHours() >= startHour && 
      now.getHours() < endHour;
    
    setIsHumanAvailable(available);
  }, []);

  return (
    <div className="support-widget">
      <h2>Support</h2>
      <p>Email: {envConfig.support.email}</p>
      <p>Phone: {envConfig.support.phone}</p>
      <p>Hours: {envConfig.support.hours}</p>
      {isHumanAvailable && (
        <p>Human agents are currently available!</p>
      )}
    </div>
  );
}
```

## Server-Side Usage (Express)

### Accessing Environment Variables

```typescript
// Direct access to process.env
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const gmailUser = process.env.GMAIL_USER;
const gmailPassword = process.env.GMAIL_APP_PASSWORD;

// Optional: Create server-side config
const serverConfig = {
  supabase: {
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  },
  email: {
    user: process.env.GMAIL_USER,
    password: process.env.GMAIL_APP_PASSWORD,
  },
  shopify: {
    adminToken: process.env.SHOPIFY_ADMIN_API_TOKEN,
  },
};
```

### Example: Creating a Supabase Admin Client

```typescript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin = createClient(supabaseUrl!, serviceRoleKey!);
```

### Example: Email Service

```typescript
import nodemailer from "nodemailer";

const emailConfig = {
  user: process.env.GMAIL_USER,
  password: process.env.GMAIL_APP_PASSWORD,
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: emailConfig,
});

export async function sendEmail(to: string, subject: string, text: string) {
  return transporter.sendMail({
    from: emailConfig.user,
    to,
    subject,
    text,
  });
}
```

### Example: Admin-Only Routes

```typescript
import express from "express";

const app = express();

app.post("/api/admin/users", (req, res) => {
  const adminEmails = (process.env.VITE_ADMIN_EMAILS || "").split(",");
  const userEmail = req.body.email;
  
  if (!adminEmails.includes(userEmail)) {
    return res.status(403).json({ error: "Unauthorized" });
  }
  
  // Admin operation
  res.json({ success: true });
});
```

## Validation and Debugging

### Validating Configuration

```typescript
import { validateEnv, logEnvConfig } from "@/lib/env-config";

// In your app initialization
try {
  validateEnv();
  logEnvConfig();
  console.log("✅ Environment configuration is valid");
} catch (error) {
  console.error("❌ Configuration error:", error);
}
```

### Checking Configuration Status

```typescript
// In development, check the server endpoint
async function checkConfigStatus() {
  const response = await fetch("/api/config-status");
  const status = await response.json();
  console.log("Configuration Status:", status);
}
```

### Using envConfig Safely

```typescript
// Always check if a config exists before using it
if (envConfig.huggingface.apiKey) {
  // Safe to use HuggingFace
} else {
  console.warn("HuggingFace not configured");
}

// Handle missing optional configs
const supportPhone = envConfig.support.phone || "Not available";
```

## Common Patterns

### Feature Flags Based on Configuration

```typescript
export const features = {
  // AI chat is enabled if either HF or OpenAI is configured
  aiChatEnabled: !!(
    envConfig.huggingface.apiKey || 
    envConfig.openai.apiKey
  ),
  
  // Shopify integration is enabled if configured
  shopifyEnabled: !!envConfig.shopify.storeDomain,
  
  // Show human agent option if available hours are set
  humanAgentAvailable: !!envConfig.humanAgent.availableHours,
};

// Use in components
if (features.aiChatEnabled) {
  // Show chat interface
}
```

### Conditional Service Initialization

```typescript
async function initializeServices() {
  // Initialize Supabase (always required)
  console.log("Initializing Supabase...");
  
  // Initialize AI service (required)
  if (envConfig.huggingface.apiKey) {
    console.log("Initializing HuggingFace...");
    // Initialize HuggingFace
  } else if (envConfig.openai.apiKey) {
    console.log("Initializing OpenAI...");
    // Initialize OpenAI
  } else {
    console.warn("No AI service configured");
  }
  
  // Initialize optional services
  if (envConfig.shopify.storeDomain) {
    console.log("Initializing Shopify...");
    // Initialize Shopify
  }
}
```

### Type-Safe Configuration Access

```typescript
// The envConfig object is fully typed
// IDE autocomplete will show available properties

// ✅ Good - TypeScript knows about these properties
envConfig.supabase.url
envConfig.support.email
envConfig.humanAgent.timezone

// ❌ Bad - Will show TypeScript error
envConfig.invalid.property
```

## Migration Guide

### From Direct import.meta.env Access

Before:
```typescript
const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
```

After:
```typescript
import { envConfig } from "@/lib/env-config";
const apiKey = envConfig.huggingface.apiKey;
```

Benefits:
- Type safety
- Single source of truth
- Easier to refactor
- Better IDE support

## Best Practices

1. **Always import from env-config module**
   ```typescript
   import { envConfig } from "@/lib/env-config"; // ✅ Good
   import.meta.env.VITE_* // ❌ Avoid
   ```

2. **Check if optional config exists**
   ```typescript
   if (envConfig.shopify.storeDomain) { // ✅ Safe
     // Use shopify config
   }
   ```

3. **Use feature flags for optional features**
   ```typescript
   const hasAI = envConfig.huggingface.apiKey || envConfig.openai.apiKey;
   ```

4. **Don't log secrets**
   ```typescript
   console.log(envConfig.huggingface.apiKey); // ❌ Bad
   // Use the logEnvConfig function instead which hides secrets
   ```

5. **Server-side only: access service role key**
   ```typescript
   // Server/backend only
   const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
   
   // Never expose service key to client
   ```

## Troubleshooting

### "Cannot find module '@/lib/env-config'"
- Make sure the file exists at `client/lib/env-config.ts`
- Check that your import path is correct

### "envConfig.property is undefined"
- Check that the environment variable is set
- Look at the structure in `env-config.ts` for correct property names
- Run the app in development mode and check browser console

### "TypeScript error: Property does not exist"
- You might be using an incorrect property name
- Check the `envConfig` object definition in `client/lib/env-config.ts`
- Use IDE autocomplete to see available properties

## See Also

- [ENV_SETUP.md](./ENV_SETUP.md) - How to set up environment variables
- [ENVIRONMENT_SETUP_SUMMARY.md](./ENVIRONMENT_SETUP_SUMMARY.md) - Summary of changes made
- [AGENTS.md](./AGENTS.md) - Project architecture overview
- [client/lib/env-config.ts](./client/lib/env-config.ts) - Configuration module source
