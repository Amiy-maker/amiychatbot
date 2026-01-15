# ⚡ QUICK REFERENCE - Environment Variables

## 🎯 The Essentials

### **Main File: `client/lib/env-config.ts`**

This ONE file contains all environment variable configuration.

---

## 📍 To Add a New Environment Variable:

### Step 1: Edit `client/lib/env-config.ts`

```typescript
export const envConfig = {
  // ... existing config ...

  // ADD YOUR NEW SECTION HERE:
  myFeature: {
    apiKey: import.meta.env.VITE_MY_API_KEY || "",
    setting: import.meta.env.VITE_MY_SETTING || "default",
  },
};
```

### Step 2: Go to [Settings](#open-settings)

- Click Settings button
- Find "Environment Variables" section
- Click "+ Add"
- Enter: `VITE_MY_API_KEY` = `your-value`
- Save

### Step 3: Use in Code

```typescript
import { envConfig } from "@/lib/env-config";

const apiKey = envConfig.myFeature.apiKey;
const setting = envConfig.myFeature.setting;
```

---

## 📋 Currently Available Variables

### Supabase

```
VITE_SUPABASE_URL          ✅ Set
VITE_SUPABASE_ANON_KEY     ✅ Set
```

### HuggingFace

```
VITE_HUGGINGFACE_API_KEY   ✅ Set
VITE_HUGGINGFACE_MODEL     ✅ Set
```

### OpenAI (Optional)

```
VITE_OPENAI_API_KEY        ⚠️ Not set (optional)
```

### Shopify

```
VITE_SHOPIFY_STORE_DOMAIN  ✅ Set
```

### Admin & Support

```
VITE_ADMIN_EMAILS          ✅ Set
VITE_SUPPORT_EMAIL         ✅ Set
VITE_SUPPORT_PHONE         ✅ Set
VITE_SUPPORT_HOURS         ✅ Set
```

### Human Agent

```
VITE_HUMAN_AGENT_AVAILABLE_HOURS  ✅ Set
VITE_HUMAN_AGENT_TIMEZONE         ✅ Set
```

### App

```
VITE_APP_URL               ✅ Set
```

---

## 📂 File Locations

| Purpose        | File                       | Action                    |
| -------------- | -------------------------- | ------------------------- |
| **Define**     | `client/lib/env-config.ts` | Edit this file            |
| **Set Values** | Builder.io Settings        | Add environment variables |
| **Template**   | `.env.example`             | Reference only            |
| **Use**        | Any component              | `import { envConfig }`    |

---

## 🔧 How It Works

```
client/lib/env-config.ts
    ↓
    Reads from:
    ↓
Builder.io Settings → Environment Variables
    ↓
    Available as:
    ↓
envConfig object in your code
```

---

## ✅ Step-by-Step Example

**Add Gmail configuration:**

### 1. Edit `client/lib/env-config.ts`

Add this to the `envConfig` object:

```typescript
email: {
  user: import.meta.env.VITE_EMAIL_USER || "",
  password: import.meta.env.VITE_EMAIL_PASSWORD || "",
}
```

### 2. Set in Builder.io Settings

Add two variables:

```
Name: VITE_EMAIL_USER
Value: ritvik@gmail.com

Name: VITE_EMAIL_PASSWORD
Value: app-password-here
```

### 3. Use in Code

```typescript
import { envConfig } from "@/lib/env-config";

console.log(envConfig.email.user); // ritvik@gmail.com
console.log(envConfig.email.password); // app-password-here
```

---

## 🚨 Important Rules

| Rule        | ✅ Correct     | ❌ Wrong       |
| ----------- | -------------- | -------------- |
| **Prefix**  | `VITE_MY_VAR`  | `MY_VAR`       |
| **Case**    | `VITE_API_KEY` | `vite_api_key` |
| **Default** | `\|\| ""`      | (no default)   |

---

## 🔍 Check It Works

### Option 1: Browser Console

```javascript
// Press F12 → Console tab
import { envConfig } from "@/lib/env-config";
console.log(envConfig);
// See all variables
```

### Option 2: API Endpoint

```
http://localhost:8080/api/config-status
```

### Option 3: In Code

```typescript
console.log(envConfig.myFeature.myVar);
```

---

## 🎯 Common Tasks

### Add API Key

```typescript
// In env-config.ts
myService: {
  apiKey: import.meta.env.VITE_MY_SERVICE_API_KEY || "",
}

// In Settings
VITE_MY_SERVICE_API_KEY = "sk_test_xxx"

// Use it
const key = envConfig.myService.apiKey;
```

### Add Contact Info

```typescript
// In env-config.ts
contact: {
  email: import.meta.env.VITE_CONTACT_EMAIL || "",
  phone: import.meta.env.VITE_CONTACT_PHONE || "",
}

// In Settings
VITE_CONTACT_EMAIL = "contact@example.com"
VITE_CONTACT_PHONE = "+1234567890"

// Use it
console.log(envConfig.contact.email);
```

### Add Feature Flag

```typescript
// In env-config.ts
features: {
  chatEnabled: import.meta.env.VITE_CHAT_ENABLED || "true",
}

// In Settings
VITE_CHAT_ENABLED = "true"

// Use it
if (envConfig.features.chatEnabled === "true") {
  // Show chat feature
}
```

---

## 📞 Need Help?

- **"Where's the main file?"** → `client/lib/env-config.ts`
- **"How do I add variables?"** → Edit that file + Builder.io Settings
- **"How do I use them?"** → `envConfig.section.variable`
- **"What's the naming format?"** → `VITE_UPPERCASE_WITH_UNDERSCORES`

---

## 🚀 TL;DR

```
1. Edit:   client/lib/env-config.ts (add your variable)
2. Set:    Builder.io Settings (add environment variable)
3. Use:    import { envConfig } from "@/lib/env-config"
4. Done!   envConfig.mySection.myVariable
```

That's all you need to know! 🎉
