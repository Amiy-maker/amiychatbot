# 📝 Environment Variables - Where They Are & How to Add More

## 🎯 Main Configuration File

### **`client/lib/env-config.ts`** ← THIS IS THE FILE!

This is where ALL environment variables are centralized and managed.

**Location:** `client/lib/env-config.ts`

**What it does:**

- Reads all environment variables from `import.meta.env.*`
- Organizes them by category (Supabase, AI Services, Admin, Support, etc.)
- Provides a clean `envConfig` object to use in your code
- Includes validation and logging functions

---

## 📋 Current Environment Variables (in env-config.ts)

### **Supabase**

```typescript
supabase: {
  url: import.meta.env.VITE_SUPABASE_URL || "",
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
}
```

**Variables:**

- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Public anon key for client access

### **AI Services (HuggingFace)**

```typescript
huggingface: {
  apiKey: import.meta.env.VITE_HUGGINGFACE_API_KEY || "",
  model: import.meta.env.VITE_HUGGINGFACE_MODEL || "google/flan-t5-large",
}
```

**Variables:**

- `VITE_HUGGINGFACE_API_KEY` - Your HuggingFace API key
- `VITE_HUGGINGFACE_MODEL` - Model name (default: google/flan-t5-large)

### **AI Services (OpenAI)**

```typescript
openai: {
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || "",
}
```

**Variables:**

- `VITE_OPENAI_API_KEY` - Your OpenAI API key

### **Shopify**

```typescript
shopify: {
  storeDomain: import.meta.env.VITE_SHOPIFY_STORE_DOMAIN || "",
}
```

**Variables:**

- `VITE_SHOPIFY_STORE_DOMAIN` - Your Shopify store domain

### **Admin & Support**

```typescript
admin: {
  emails: (import.meta.env.VITE_ADMIN_EMAILS || "").split(",").filter(Boolean),
}

support: {
  email: import.meta.env.VITE_SUPPORT_EMAIL || "support@mayinbrands.com",
  phone: import.meta.env.VITE_SUPPORT_PHONE || "",
  hours: import.meta.env.VITE_SUPPORT_HOURS || "",
}
```

**Variables:**

- `VITE_ADMIN_EMAILS` - Comma-separated admin emails
- `VITE_SUPPORT_EMAIL` - Support email address
- `VITE_SUPPORT_PHONE` - Support phone number
- `VITE_SUPPORT_HOURS` - Business hours

### **Human Agent**

```typescript
humanAgent: {
  availableHours: import.meta.env.VITE_HUMAN_AGENT_AVAILABLE_HOURS || "10-17",
  timezone: import.meta.env.VITE_HUMAN_AGENT_TIMEZONE || "Asia/Kolkata",
}
```

**Variables:**

- `VITE_HUMAN_AGENT_AVAILABLE_HOURS` - Hours (format: "10-17")
- `VITE_HUMAN_AGENT_TIMEZONE` - Timezone

### **Application**

```typescript
app: {
  url: import.meta.env.VITE_APP_URL || "http://localhost:3000",
}
```

**Variables:**

- `VITE_APP_URL` - Your application URL

---

## 🔧 How to Add a NEW Environment Variable

### Step 1: Add It to `env-config.ts`

Edit `client/lib/env-config.ts` and add to the `envConfig` object:

```typescript
export const envConfig = {
  // ... existing config ...

  // NEW SECTION: Email Configuration
  email: {
    gmailUser: import.meta.env.VITE_GMAIL_USER || "",
    gmailPassword: import.meta.env.VITE_GMAIL_PASSWORD || "",
  },

  // ... rest of config ...
};
```

### Step 2: Set in Builder.io Settings

1. Click **[Settings](#open-settings)** (top of interface)
2. Find the **Environment Variables** section
3. Add new variable:
   - **Name:** `VITE_GMAIL_USER`
   - **Value:** `your-email@gmail.com`
4. Click Add
5. Repeat for each new variable

### Step 3: Use in Your Code

```typescript
// In any React component
import { envConfig } from "@/lib/env-config";

const MyComponent = () => {
  const gmailUser = envConfig.email.gmailUser;
  return <div>Gmail: {gmailUser}</div>;
};
```

---

## 📍 Where Variables Are SET

### Development (Local Testing)

**Location:** Builder.io Settings → Environment Variables

```
Click: Settings (top navigation)
Look for: Environment Variables section
Add: Name and Value pairs
Example:
  Name: VITE_GMAIL_USER
  Value: ritvik@mayinbrands.com
```

### Production (Netlify/Vercel)

**Netlify:**

1. Go to Netlify Dashboard
2. Project Settings → Environment
3. Add variables there

**Vercel:**

1. Go to Vercel Dashboard
2. Project Settings → Environment Variables
3. Add variables there

---

## 📍 Where Variables Are USED

### In Code (React Components)

**File:** Any React component

```typescript
import { envConfig } from "@/lib/env-config";

// Use it anywhere:
const supportEmail = envConfig.support.email;
const adminEmails = envConfig.admin.emails;
const supabaseUrl = envConfig.supabase.url;
```

### In Library Files

**Files:**

- `client/lib/huggingface-service.ts` - Uses `VITE_HUGGINGFACE_API_KEY`
- `client/lib/supabase.ts` - Uses Supabase credentials
- `client/pages/Chat.tsx` - Uses configuration

Example:

```typescript
// In huggingface-service.ts
const apiToken = import.meta.env.VITE_HUGGINGFACE_API_KEY;
// Or via the config module:
import { envConfig } from "@/lib/env-config";
const apiToken = envConfig.huggingface.apiKey;
```

---

## ✅ Current Status - What's Already Configured

All 16 variables are already set in your Builder.io environment:

```
✅ VITE_SUPABASE_URL                    = https://gznrqwegosaynvtklpzz.supabase.co
✅ VITE_SUPABASE_ANON_KEY               = [Configured in Settings]
✅ VITE_HUGGINGFACE_API_KEY             = [Configured in Settings]
✅ VITE_HUGGINGFACE_MODEL               = google/flan-t5-large
✅ VITE_SHOPIFY_STORE_DOMAIN            = c30a6c-57.myshopify.com
✅ VITE_ADMIN_EMAILS                    = ritvik@mayinbrands.com, mohit@mayinbrands.com
✅ VITE_SUPPORT_EMAIL                   = support@mayinbrands.com
✅ VITE_SUPPORT_PHONE                   = +91-9039075533
✅ VITE_SUPPORT_HOURS                   = Monday-Friday, 9 AM - 5 PM IST
✅ VITE_HUMAN_AGENT_AVAILABLE_HOURS     = 10-17
✅ VITE_HUMAN_AGENT_TIMEZONE            = Asia/Kolkata
✅ VITE_APP_URL                         = http://localhost:3000
```

---

## 🔄 How to Modify Existing Variables

### Option 1: Via Builder.io Settings (Recommended)

1. Click **[Settings](#open-settings)**
2. Find the variable you want to change
3. Edit the Value
4. Restart dev server

### Option 2: In Development .env File

Create a `.env.local` file in your project root:

```
VITE_SUPABASE_URL=https://your-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-key
VITE_HUGGINGFACE_API_KEY=your-hf-key
```

**Note:** This file should NOT be committed to git (already in .gitignore)

---

## 🎯 Variable Naming Rules

### Client-Side Variables (Accessible in React)

Must start with `VITE_` prefix:

```
✅ VITE_SUPABASE_URL
✅ VITE_HUGGINGFACE_API_KEY
✅ VITE_ADMIN_EMAILS
```

### Server-Side Variables (Express)

No prefix needed:

```
✅ GMAIL_USER
✅ SHOPIFY_ADMIN_API_TOKEN
✅ SUPABASE_SERVICE_ROLE_KEY
```

---

## 📚 Related Files

### Files That READ Environment Variables

1. **`client/lib/env-config.ts`**
   - Central configuration module
   - All variables defined here

2. **`client/lib/huggingface-service.ts`**
   - Reads: `VITE_HUGGINGFACE_API_KEY`, `VITE_HUGGINGFACE_MODEL`

3. **`client/lib/supabase.ts`**
   - Reads: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

4. **`client/pages/Chat.tsx`**
   - Uses: `envConfig` from env-config.ts

5. **`client/main.tsx`**
   - Logs configuration on startup

### Files That DEFINE Variables

1. **`.env.example`**
   - Template showing all possible variables

2. **Builder.io Settings**
   - Where you actually set the values

---

## ⚙️ Configuration Access Methods

### Method 1: Using the Config Module (Recommended)

```typescript
import { envConfig } from "@/lib/env-config";

// Type-safe, organized access
const email = envConfig.support.email;
const apiKey = envConfig.huggingface.apiKey;
```

### Method 2: Direct Import.meta Access

```typescript
// Less recommended but works
const url = import.meta.env.VITE_SUPABASE_URL;
```

### Method 3: In Server Code

```typescript
// For Express server
const gmailUser = process.env.GMAIL_USER;
```

---

## 🔐 Security Notes

### Never Store Secrets in Code

❌ Bad:

```typescript
const apiKey = "sk_test_12345"; // Don't do this!
```

✅ Good:

```typescript
// Use environment variables instead
const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
```

### Never Commit .env Files

```
.env.local      ❌ Don't commit (has secrets)
.env.example    ✅ Commit (no secrets)
```

### Variables Are Secure

- Set in Builder.io Settings (not in code)
- Secrets not exposed to browser (except public keys)
- Service role keys only on server

---

## 🧪 How to Test Configuration

### In Browser Console

```javascript
// Press F12 to open DevTools → Console tab

// Test if variables are loaded
import.meta.env.VITE_SUPABASE_URL;
// Should show your URL

// Test config module
import { envConfig } from "@/lib/env-config";
console.log(envConfig);
// Should show all your configuration
```

### Check Configuration Endpoint

```
Visit: http://localhost:8080/api/config-status

Shows which services are configured
```

---

## 📝 Quick Reference - Adding New Variables

### To Add a New Variable:

**1. Add to `client/lib/env-config.ts`:**

```typescript
// In the envConfig object
myFeature: {
  setting: import.meta.env.VITE_MY_SETTING || "default",
}
```

**2. Set in Builder.io Settings:**

- Click Settings
- Add: `VITE_MY_SETTING` = value

**3. Use in Code:**

```typescript
import { envConfig } from "@/lib/env-config";
const value = envConfig.myFeature.setting;
```

---

## ✨ Key Takeaway

**All environment variables are managed in ONE place:**

```
📍 File: client/lib/env-config.ts
📍 Set in: Builder.io Settings → Environment Variables
📍 Used in: Any file via: import { envConfig } from "@/lib/env-config"
```

That's it! This centralized approach makes it easy to manage all your configuration in one place.

---

## Need to Add More Variables?

1. Edit `client/lib/env-config.ts`
2. Add your variable(s) to the `envConfig` object
3. Go to Builder.io Settings
4. Add the environment variable
5. Restart dev server
6. Use `envConfig.yourNewVariable` in your code

Simple! 🚀
