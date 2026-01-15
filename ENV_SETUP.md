# Environment Configuration Guide

This document explains how environment variables are configured and used in the application.

## Overview

The application uses environment variables to configure:

- **Supabase**: Database and authentication
- **AI Services**: Hugging Face or OpenAI for conversational AI
- **Shopify**: E-commerce integration
- **Gmail**: Email notifications
- **Admin & Support**: Contact information and support configuration

## Environment Variables

### Required Variables

#### Supabase (REQUIRED)

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

**How to get these:**

1. Go to https://supabase.com
2. Create/select your project
3. Go to Settings → API
4. Copy your Project URL and Anon Key
5. Get the Service Role Key from the same page (keep it secret!)

#### AI Services (Choose at least one)

**Option 1: Hugging Face Inference API**

```
VITE_HUGGINGFACE_API_KEY=hf_your_api_key_here
VITE_HUGGINGFACE_MODEL=google/flan-t5-large
```

**How to get Hugging Face API Key:**

1. Go to https://huggingface.co
2. Sign up/login
3. Go to Settings → Access Tokens
4. Create a new token with "read" permissions

**Option 2: OpenAI API**

```
VITE_OPENAI_API_KEY=sk_your_api_key_here
```

**How to get OpenAI API Key:**

1. Go to https://platform.openai.com
2. Sign up/login
3. Go to API Keys
4. Create a new API key

### Optional Variables

#### Shopify

```
VITE_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_ADMIN_API_TOKEN=shpat_your_token_here
```

#### Gmail (for email notifications)

```
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password-here
```

**How to get Gmail App Password:**

1. Enable 2-Step Verification on your Google Account
2. Go to Google Account → Security → App passwords
3. Create a new app password for "Mail" and "Windows/Mac/Linux"

#### Admin & Support

```
VITE_ADMIN_EMAILS=admin1@example.com,admin2@example.com
VITE_SUPPORT_EMAIL=support@example.com
VITE_SUPPORT_PHONE=+1-234-567-8900
VITE_SUPPORT_HOURS=Monday-Friday, 9 AM - 5 PM IST
```

#### Human Agent

```
VITE_HUMAN_AGENT_AVAILABLE_HOURS=10-17
VITE_HUMAN_AGENT_TIMEZONE=Asia/Kolkata
```

#### Application

```
VITE_APP_URL=http://localhost:3000
```

## Setting Environment Variables

### Development (Local)

Environment variables are managed through the Builder.io development environment. They are automatically set in the Docker container.

1. Click **Settings** in the top navigation
2. Environment variables are automatically configured for your project
3. The dev server will automatically use these variables

### Production

For production deployment:

1. **Using Builder.io + Netlify:**
   - Connect to Netlify through the MCP integration
   - Set environment variables in Netlify dashboard
   - https://docs.netlify.com/configure-builds/environment-variables/

2. **Using Builder.io + Vercel:**
   - Connect to Vercel through the MCP integration
   - Set environment variables in Vercel project settings
   - https://vercel.com/docs/projects/environment-variables

3. **Self-hosted:**
   - Create a `.env.local` file in the project root
   - Use the format from `.env.example`
   - Never commit `.env.local` to version control

## Variable Naming Conventions

- **Client-side variables** (accessible in React): Prefix with `VITE_`
  - Accessible via `import.meta.env.VITE_*`
  - These are baked into the build (non-secret)

- **Server-side variables** (Express backend): No prefix needed
  - Accessible via `process.env.*`
  - Not included in client bundles

## Accessing Variables in Code

### In React Components/Client Code

```typescript
import { envConfig } from "@/lib/env-config";

// Access configuration
const supabaseUrl = envConfig.supabase.url;
const supportEmail = envConfig.support.email;
```

### In Server Code

```typescript
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const gmailUser = process.env.GMAIL_USER;
```

## Validating Configuration

The app includes a validation function that checks required variables on startup:

```typescript
import { validateEnv } from "@/lib/env-config";

validateEnv(); // Throws error if required vars are missing
```

This is automatically called in development mode to help catch configuration issues early.

## Troubleshooting

### "VITE_SUPABASE_URL is not set"

- Make sure the environment variable is configured in Builder.io settings
- Restart the dev server after setting variables
- Check that the variable name matches exactly (case-sensitive)

### "VITE_HUGGINGFACE_API_KEY is not configured"

- Verify your Hugging Face API key is set correctly
- Make sure there are no extra spaces or quotes
- Check that the API key is valid (hasn't expired)
- You can test the connection in the Chat page

### "Invalid Supabase credentials"

- Verify the URL format: `https://your-project.supabase.co`
- Make sure the anon key is correct and hasn't been regenerated
- Check that the Supabase project is active
- Test the connection from the Chat page

## Security Best Practices

1. **Never commit `.env.local` or secrets to git**
2. **Use `.env.example`** to document required variables (no secrets)
3. **Rotate API keys periodically**, especially public ones like Supabase Anon Key
4. **Use service role key only on the server**, never expose in client code
5. **Use app-specific passwords** for Gmail instead of main account password
6. **Keep API keys in environment variables**, not hardcoded
7. **Monitor API usage** to detect unauthorized access

## Reference

- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Supabase API Keys](https://supabase.com/docs/guides/api)
- [Hugging Face API](https://huggingface.co/docs/api-inference)
- [OpenAI API](https://platform.openai.com/docs)
- [Shopify Admin API](https://shopify.dev/docs/admin-api)
