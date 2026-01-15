# 🎯 WHERE TO ADD ENVIRONMENT VARIABLES - Quick Visual Guide

## The Simple Answer

There are **2 places** where environment variables are handled:

---

## 📍 Place 1: Define Variables in Code

### File: `client/lib/env-config.ts`

**What to do:**

1. Open the file: `client/lib/env-config.ts`
2. Find the `envConfig` object
3. Add your new variable

**Example - Adding Gmail Configuration:**

```typescript
// BEFORE (line ~45):
export const envConfig = {
  // Supabase Configuration
  supabase: { ... },

  // AI Services Configuration
  huggingface: { ... },

  // ... more config ...

  // Application Configuration
  app: { ... },
};

// AFTER - Add this section:
export const envConfig = {
  // ... all existing config ...

  // ✨ NEW: Email Configuration
  email: {
    gmailUser: import.meta.env.VITE_GMAIL_USER || "",
    gmailPassword: import.meta.env.VITE_GMAIL_PASSWORD || "",
  },

  // ... rest of config ...
};
```

**Key Points:**

- Variable name must start with `VITE_` (for client-side)
- Use `import.meta.env.VITE_*` to read the value
- Provide a default value using `|| "default"`

---

## 📍 Place 2: Set Variable Values

### Location: Builder.io Settings → Environment Variables

**What to do:**

1. Click **[Settings](#open-settings)** (top navigation)
2. Scroll to **Environment Variables** section
3. Click **Add Variable**
4. Enter Name and Value
5. Click Save

**Example - For the Email Configuration Above:**

```
Add Variable 1:
  Name:  VITE_GMAIL_USER
  Value: ritvik@mayinbrands.com

Add Variable 2:
  Name:  VITE_GMAIL_PASSWORD
  Value: dqfxsittpbsithsz
```

**Screenshot Path:**

```
Top Navigation
    ↓
Settings (button)
    ↓
Environment Variables section
    ↓
+ Add Variable button
```

---

## 📋 Complete Workflow - Adding a New Variable

### Step 1️⃣: Edit `client/lib/env-config.ts`

```typescript
// Add to envConfig object
myNewFeature: {
  setting: import.meta.env.VITE_MY_NEW_SETTING || "default",
}
```

### Step 2️⃣: Go to Settings

Click [Settings](#open-settings) in Builder.io

### Step 3️⃣: Add Environment Variable

- Name: `VITE_MY_NEW_SETTING`
- Value: `your-actual-value`

### Step 4️⃣: Restart Dev Server

- New variables take effect after restart

### Step 5️⃣: Use in Code

```typescript
import { envConfig } from "@/lib/env-config";

const myValue = envConfig.myNewFeature.setting;
```

---

## 🗂️ File Structure

```
Your Project
├── client/
│   ├── lib/
│   │   └── env-config.ts          ← 📍 ADD NEW VARIABLES HERE
│   ├── pages/
│   ├── components/
│   └── ...
├── server/
├── .env.example                    ← Template (reference only)
└── ... other files ...
```

**Only file you need to edit:** `client/lib/env-config.ts`

---

## 👀 Current Variables in `env-config.ts`

### What Already Exists

```typescript
export const envConfig = {
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || "",
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
  },

  huggingface: {
    apiKey: import.meta.env.VITE_HUGGINGFACE_API_KEY || "",
    model: import.meta.env.VITE_HUGGINGFACE_MODEL || "google/flan-t5-large",
  },

  openai: {
    apiKey: import.meta.env.VITE_OPENAI_API_KEY || "",
  },

  shopify: {
    storeDomain: import.meta.env.VITE_SHOPIFY_STORE_DOMAIN || "",
  },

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

  humanAgent: {
    availableHours: import.meta.env.VITE_HUMAN_AGENT_AVAILABLE_HOURS || "10-17",
    timezone: import.meta.env.VITE_HUMAN_AGENT_TIMEZONE || "Asia/Kolkata",
  },

  app: {
    url: import.meta.env.VITE_APP_URL || "http://localhost:3000",
  },
};
```

---

## ✅ Currently Set Variables

All of these are already set in Builder.io Settings:

```
✅ VITE_SUPABASE_URL
✅ VITE_SUPABASE_ANON_KEY
✅ VITE_HUGGINGFACE_API_KEY
✅ VITE_HUGGINGFACE_MODEL
✅ VITE_SHOPIFY_STORE_DOMAIN
✅ VITE_ADMIN_EMAILS
✅ VITE_SUPPORT_EMAIL
✅ VITE_SUPPORT_PHONE
✅ VITE_SUPPORT_HOURS
✅ VITE_HUMAN_AGENT_AVAILABLE_HOURS
✅ VITE_HUMAN_AGENT_TIMEZONE
✅ VITE_APP_URL
```

---

## 🔄 To Add a NEW Variable - Quick Steps

### 1. Edit Code

**File:** `client/lib/env-config.ts`

Add to the `envConfig` object:

```typescript
myNewFeature: {
  setting: import.meta.env.VITE_MY_SETTING || "default",
}
```

### 2. Set in Settings

**Click:** [Settings](#open-settings)
**Add:**

- Name: `VITE_MY_SETTING`
- Value: `actual-value`

### 3. Use in Components

```typescript
import { envConfig } from "@/lib/env-config";
const value = envConfig.myNewFeature.setting;
```

---

## 📖 Examples - Different Types of Variables

### Example 1: API Key

```typescript
// In env-config.ts
myService: {
  apiKey: import.meta.env.VITE_MY_SERVICE_API_KEY || "",
}

// In Settings
Name: VITE_MY_SERVICE_API_KEY
Value: sk_test_xxx

// In code
const key = envConfig.myService.apiKey;
```

### Example 2: Email Configuration

```typescript
// In env-config.ts
email: {
  user: import.meta.env.VITE_EMAIL_USER || "",
  password: import.meta.env.VITE_EMAIL_PASSWORD || "",
}

// In Settings
Name: VITE_EMAIL_USER
Value: user@example.com

Name: VITE_EMAIL_PASSWORD
Value: secret123

// In code
const user = envConfig.email.user;
const password = envConfig.email.password;
```

### Example 3: Multiple Values

```typescript
// In env-config.ts
notification: {
  enabled: import.meta.env.VITE_NOTIFICATIONS_ENABLED || "true",
  email: import.meta.env.VITE_NOTIFICATION_EMAIL || "admin@example.com",
}

// In Settings
Name: VITE_NOTIFICATIONS_ENABLED
Value: true

Name: VITE_NOTIFICATION_EMAIL
Value: admin@example.com

// In code
const enabled = envConfig.notification.enabled === "true";
const email = envConfig.notification.email;
```

---

## ⚠️ Important Rules

### Variable Name Format

```
✅ Correct:   VITE_MY_VARIABLE_NAME
❌ Wrong:     MY_VARIABLE_NAME (missing VITE_)
❌ Wrong:     vite_my_variable (lowercase)
```

### Only Client-Side Variables Use VITE\_

```
✅ Client (in code):  VITE_SUPABASE_URL
✅ Server (express):  GMAIL_USER (no VITE_ needed)
```

### Default Values Required

```
✅ Good:   import.meta.env.VITE_KEY || "default"
❌ Bad:    import.meta.env.VITE_KEY (might be undefined)
```

---

## 🔍 Verify Your Changes

### Check 1: Look in Browser Console

```javascript
// Open F12 → Console
import { envConfig } from "@/lib/env-config";
console.log(envConfig);
// Should show your new variables
```

### Check 2: Visit Config Status

```
http://localhost:8080/api/config-status
// Shows which services are configured
```

### Check 3: Check in Code

```typescript
// In your component
console.log(envConfig.myNewFeature);
// Should log your value
```

---

## 🎯 Summary

| Task                 | File                       | Action                    |
| -------------------- | -------------------------- | ------------------------- |
| **Add new variable** | `client/lib/env-config.ts` | Add to `envConfig` object |
| **Set value**        | Builder.io Settings        | Add Environment Variable  |
| **Use in code**      | Any component              | `import { envConfig }`    |
| **View all vars**    | `.env.example`             | Reference (don't edit)    |

---

## 🚀 Quick Reference

```
📝 Edit:    client/lib/env-config.ts
⚙️ Set:     Builder.io Settings → Environment Variables
💻 Use:     import { envConfig } from "@/lib/env-config"
✅ Check:   http://localhost:8080/api/config-status
```

---

## Questions?

- **"Where do I add variables?"** → `client/lib/env-config.ts`
- **"Where do I set values?"** → Builder.io Settings
- **"How do I use them?"** → `envConfig.myFeature.setting`
- **"What's the format?"** → `VITE_MY_SETTING_NAME`

That's it! 🎉
