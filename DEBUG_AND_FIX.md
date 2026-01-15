# 🔧 Debug and Fix - Error Solutions

## Error Summary

You have 2 errors:

1. **HuggingFace Connection Error**: `TypeError: Failed to fetch`
   - Likely cause: CORS issue or invalid API key
   - Impact: Chat AI not working

2. **Supabase Table Error**: `Could not find the table 'public.conversations'`
   - Cause: Tables not created OR using wrong table name
   - Hint: System suggests `public.chat_sessions` exists
   - Impact: Can't save conversations

---

## 🔍 Issue 1: HuggingFace "Failed to fetch" Error

### Possible Causes

1. **CORS Issue** - HuggingFace API blocked the request
2. **Invalid API Key** - Key might be expired or wrong
3. **Network Issue** - Connection problem
4. **API Rate Limit** - Too many requests

### How to Debug

#### Step 1: Check if API Key is Valid

```bash
# Open browser DevTools (F12)
# Go to Console tab
# Run this:
console.log(import.meta.env.VITE_HUGGINGFACE_API_KEY?.substring(0, 10))
# Should show something like: hf_RYEjPP...
```

#### Step 2: Check API Key in Supabase

1. Go to https://huggingface.co
2. Go to Settings → Access Tokens
3. Check if your token still exists and is valid

#### Step 3: Test Direct API Call

Open browser console and run:

```javascript
const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
const url = "https://api-inference.huggingface.co/models/lmsys/vicuna-7b-v1.5";

fetch(url, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    inputs: "Hello",
    parameters: { max_new_tokens: 10 },
  }),
})
  .then((r) => r.json())
  .then((d) => console.log(d))
  .catch((e) => console.error(e));
```

### Possible Solutions

#### Solution A: Check and Renew API Key

1. **Go to HuggingFace Settings:**
   - https://huggingface.co/settings/tokens

2. **Check existing tokens:**
   - Look for your token
   - Check if it's still valid

3. **Create new token if needed:**
   - Click "New token"
   - Name: "Amiy Naturals Chat"
   - Type: "Read"
   - Click "Create"

4. **Update in Builder.io:**
   - Click [Settings](#open-settings)
   - Find `VITE_HUGGINGFACE_API_KEY`
   - Update with new token
   - Restart dev server

#### Solution B: Use Fallback - Switch to OpenAI

If HuggingFace is having issues, you can use OpenAI instead:

1. **You need an OpenAI API key:**
   - Go to https://platform.openai.com/api-keys
   - Create a new key

2. **Set in Builder.io:**
   - Click [Settings](#open-settings)
   - Add `VITE_OPENAI_API_KEY` environment variable
   - Restart dev server

3. **The code will automatically detect it** and use OpenAI instead of HuggingFace

---

## 🔍 Issue 2: Supabase Table Mismatch Error

### Root Cause

The error message is very helpful: **"Perhaps you meant the table 'public.chat_sessions'?"**

This means:

- ❌ Table `conversations` doesn't exist
- ✅ Table `chat_sessions` DOES exist

### Solution: Option A - Use Existing Table

If `chat_sessions` table exists, update your code to use it:

**File: `client/lib/supabase-conversations.ts`**

Find and replace all instances:

- Replace `"conversations"` with `"chat_sessions"`
- Keep everything else the same

**Changes needed:**

```typescript
// BEFORE:
const { data, error } = await supabase
  .from("conversations") // ❌ This table doesn't exist
  .insert([{ user_id: userId || null }])
  .select()
  .single();

// AFTER:
const { data, error } = await supabase
  .from("chat_sessions") // ✅ This table exists
  .insert([{ user_id: userId || null }])
  .select()
  .single();
```

### Solution: Option B - Create Missing Tables

If you want to use `conversations` table, create it in Supabase:

1. Go to Supabase SQL Editor
2. Run this SQL:

```sql
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  total_messages INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('user', 'bot')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_intents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_message TEXT NOT NULL,
  detected_intent TEXT,
  category TEXT,
  bot_response TEXT,
  user_satisfaction INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_intents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all conversations" ON conversations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all messages" ON messages FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all intents" ON user_intents FOR ALL USING (true) WITH CHECK (true);
```

---

## 🛠️ Step-by-Step Fix

### For HuggingFace Error

**Step 1:** Check which is the issue

```javascript
// Check if API key exists
const key = import.meta.env.VITE_HUGGINGFACE_API_KEY;
console.log("API Key exists:", !!key);
console.log("First 20 chars:", key?.substring(0, 20));
```

**Step 2:** If key is missing or wrong

- Go to HuggingFace: https://huggingface.co/settings/tokens
- Generate new token
- Update in Builder.io Settings
- Restart dev server

**Step 3:** If network error persists

- Try using OpenAI instead (see below)

### For Supabase Error

**Step 1:** Check which tables exist

1. Go to Supabase Dashboard
2. Click "Table Editor"
3. Look for `chat_sessions` or `conversations`

**Step 2A: If `chat_sessions` exists**

- Update code to use `chat_sessions`
- See section below for code changes

**Step 2B: If neither table exists**

- Create tables using SQL provided above
- OR create just `chat_sessions` if that's what you want

---

## 📝 Code Fix: Update Table Names

If you're using `chat_sessions` instead of `conversations`:

**File: `client/lib/supabase-conversations.ts`**

Replace all table references:

```typescript
// Find and replace:
// "conversations" → "chat_sessions"
// "conversation_id" → "chat_session_id" (if your table uses this)
```

**Quick fix - replace these lines:**

```typescript
// Line ~35: createConversation function
const { data, error } = await supabase
  .from("chat_sessions") // Changed from "conversations"
  .insert([{ user_id: userId || null }])
  .select()
  .single();

// Line ~60: saveMessage function
const { data, error } = await supabase
  .from("messages")
  .insert([
    {
      chat_session_id: conversationId, // May need to rename from conversation_id
      // ... rest stays same
    },
  ])
  .select()
  .single();

// And everywhere else that references "conversations" table
```

---

## 🔄 Recommended Quick Fix

### Option 1: Use OpenAI (If HF continues to fail)

**Pros:**

- No network issues
- More reliable
- Better quality responses

**Cons:**

- Costs money per request

**Steps:**

1. Get OpenAI API key: https://platform.openai.com/api-keys
2. Add to Builder.io Settings: `VITE_OPENAI_API_KEY`
3. Restart dev server
4. Code will automatically switch to OpenAI

### Option 2: Create Supabase Tables

**Pros:**

- Everything works end-to-end
- Free database
- Matches original design

**Cons:**

- Takes 5 minutes

**Steps:**

1. Copy SQL from above
2. Paste in Supabase SQL Editor
3. Click Run
4. Tables created ✅

---

## ✅ After Fixes

### Verify HuggingFace Works

1. Go to `/chat` page
2. Look for "Vicuna 🦙" in header
3. Should show green dot
4. Send a message
5. Should get response

### Verify Supabase Works

1. Send a message on `/chat`
2. Go to Supabase Table Editor
3. Click on conversations/chat_sessions table
4. Should see your conversation
5. Click on messages table
6. Should see your message + bot response

---

## 🆘 If You're Still Stuck

### For HuggingFace Issues

1. Check API key validity
2. Try OpenAI instead
3. Check network in DevTools (F12 → Network tab)
4. Look for failed requests to api-inference.huggingface.co

### For Supabase Issues

1. Check which tables actually exist
2. Update code to match existing tables
3. Or create missing tables
4. Check RLS policies allow public access

---

## Debug Checklist

- [ ] Checked HuggingFace API key is valid
- [ ] Checked Supabase project and tables
- [ ] Identified which table to use (chat_sessions vs conversations)
- [ ] Updated code if needed
- [ ] Restarted dev server
- [ ] Tested /chat page
- [ ] Verified both services connected

---

## Quick Commands to Debug

### In Browser Console

```javascript
// Check HF API key
import.meta.env.VITE_HUGGINGFACE_API_KEY;

// Check Supabase URL
import.meta.env.VITE_SUPABASE_URL;

// Check config
import { envConfig } from "@/lib/env-config";
console.log(envConfig);
```

---

## Summary

| Error                  | Cause                  | Fix                          |
| ---------------------- | ---------------------- | ---------------------------- |
| HF "Failed to fetch"   | Invalid key or network | Renew API key or use OpenAI  |
| Supabase table missing | Tables not created     | Create tables OR update code |

---

**Next Step:** Follow the appropriate fix above based on your situation.
