# Required Setup Steps to Run the Application

## Overview

The environment variables are already configured in the Docker development environment. However, you need to set up your **Supabase database** with the proper tables and schema. This guide walks you through everything needed.

---

## Step 1: Verify Environment Variables ✅ (Already Done)

All 16 environment variables are already configured:

- ✅ Supabase URL and keys
- ✅ HuggingFace API key and model
- ✅ Shopify credentials
- ✅ Gmail credentials
- ✅ Admin and support information

**Action:** Nothing to do here - already configured!

---

## Step 2: Set Up Supabase Database (CRITICAL) ⚠️

Your Supabase project exists, but you need to create the tables that the application expects.

### 2.1 Access Your Supabase Project

1. Go to https://supabase.com
2. Sign in with your account
3. Select the project: **gznrqwegosaynvtklpzz**
4. Click on **SQL Editor** in the left sidebar

### 2.2 Create Required Tables

You need to create 3 tables: `conversations`, `messages`, and `user_intents`.

**Copy and paste this SQL into Supabase SQL Editor:**

```sql
-- Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  total_messages INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('user', 'bot')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_intents table for learning
CREATE TABLE IF NOT EXISTS user_intents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_message TEXT NOT NULL,
  detected_intent TEXT,
  category TEXT,
  bot_response TEXT,
  user_satisfaction INTEGER CHECK (user_satisfaction >= 1 AND user_satisfaction <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_user_intents_conversation_id ON user_intents(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);

-- Enable Row Level Security
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_intents ENABLE ROW LEVEL SECURITY;
```

**Steps to execute:**

1. Paste the SQL above into the SQL Editor
2. Click **Run** (or press Ctrl+Enter)
3. Should see: "Executed Successfully" message

### 2.3 Create RLS Policies (Allow Public Access for Now)

**For Development:** Add permissive policies to allow public access (we'll secure later).

Paste this SQL:

```sql
-- Policies for conversations table (allow all operations)
CREATE POLICY "Allow public access to conversations" ON conversations
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert to conversations" ON conversations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update to conversations" ON conversations
  FOR UPDATE USING (true) WITH CHECK (true);

-- Policies for messages table (allow all operations)
CREATE POLICY "Allow public access to messages" ON messages
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert to messages" ON messages
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update to messages" ON messages
  FOR UPDATE USING (true) WITH CHECK (true);

-- Policies for user_intents table (allow all operations)
CREATE POLICY "Allow public access to user_intents" ON user_intents
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert to user_intents" ON user_intents
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update to user_intents" ON user_intents
  FOR UPDATE USING (true) WITH CHECK (true);
```

**Steps:**

1. Paste this SQL
2. Click **Run**
3. Should see success messages

### 2.4 Create Helper Function

The code calls a function to increment message count. Add this function:

```sql
-- Create function to increment message count
CREATE OR REPLACE FUNCTION increment_message_count(conversation_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE conversations
  SET total_messages = total_messages + 1
  WHERE id = conversation_id;
END;
$$ LANGUAGE plpgsql;

-- Grant permission to call function
GRANT EXECUTE ON FUNCTION increment_message_count(UUID) TO anon, authenticated;
```

**Steps:**

1. Paste this SQL
2. Click **Run**
3. Should see success message

### ✅ Verification

After creating the tables:

1. Go to **Table Editor** in the left sidebar
2. Should see three new tables:
   - `conversations`
   - `messages`
   - `user_intents`

3. Each table should have the correct columns:
   - **conversations**: id, user_id, started_at, total_messages, created_at
   - **messages**: id, conversation_id, type, content, created_at
   - **user_intents**: id, conversation_id, user_message, detected_intent, category, bot_response, user_satisfaction, created_at

---

## Step 3: Verify Environment Variables Are Loaded (VERIFICATION)

### 3.1 Check Configuration Status Endpoint

Open your browser and go to:

```
http://localhost:8080/api/config-status
```

**Expected response:**

```json
{
  "environment": "development",
  "supabase": {
    "url": "✓ configured",
    "anonKey": "✓ configured",
    "serviceRoleKey": "✓ configured"
  },
  "ai": {
    "huggingface": "✓ configured",
    "openai": "✗ not set"
  },
  "shopify": {
    "storeDomain": "✓ configured",
    "adminToken": "✓ configured"
  },
  "gmail": {
    "user": "✓ configured",
    "appPassword": "✓ configured"
  },
  "admin": {
    "emails": "✓ configured"
  },
  "support": {
    "email": "support@mayinbrands.com",
    "phone": "✓ configured",
    "hours": "✓ configured"
  }
}
```

### 3.2 Check Browser Console

1. Open DevTools: Press **F12**
2. Go to **Console** tab
3. Should see message: **"📋 Environment Configuration"**
4. Shows all configured services with checkmarks

### 3.3 If Not Configured

- Make sure dev server is running
- If not, the variables might not be loaded
- You may need to restart the dev server

---

## Step 4: Test the Chat Integration

### 4.1 Navigate to Chat Page

1. Open browser: `http://localhost:8080`
2. Click **"Start Chatting Now"** or navigate to `/chat`
3. Should see the chat interface

### 4.2 Check Connection Status

Look at the top-right of the chat header:

- **Vicuna 🦙** with green dot = AI connected ✅
- **Learning** with green dot = Database connected ✅

### 4.3 Send a Test Message

1. Type in the chat input: **"Hi, how are you?"**
2. Press **Send**
3. Should receive a response from HuggingFace AI
4. Message should be saved to Supabase database

### 4.4 If Something Fails

Check the browser console (F12) for error messages:

- **"Supabase connection test failed"** = Database table issue
- **"Invalid Supabase credentials"** = Environment variables issue
- **"Rate limit exceeded"** = HuggingFace API issue

---

## Configuration Checklist

| Item                      | Status     | Action                   |
| ------------------------- | ---------- | ------------------------ |
| Environment Variables Set | ✅ Done    | None needed              |
| Supabase URL Configured   | ✅ Done    | Verify via config-status |
| Supabase Project Created  | ✅ Done    | Exists already           |
| Conversations Table       | ⚠️ PENDING | Create via SQL           |
| Messages Table            | ⚠️ PENDING | Create via SQL           |
| User Intents Table        | ⚠️ PENDING | Create via SQL           |
| RLS Policies              | ⚠️ PENDING | Create via SQL           |
| Helper Function           | ⚠️ PENDING | Create via SQL           |
| Test Chat                 | ⚠️ PENDING | Test after DB setup      |

---

## Order of Steps

### FIRST: Create Supabase Tables (Critical)

1. Go to Supabase → SQL Editor
2. Copy & paste the "Create Tables" SQL
3. Click Run
4. Copy & paste the "RLS Policies" SQL
5. Click Run
6. Copy & paste the "Helper Function" SQL
7. Click Run

### SECOND: Verify Configuration

1. Visit `http://localhost:8080/api/config-status`
2. Should show all services as "✓ configured"
3. Open DevTools Console
4. Should see "📋 Environment Configuration" log

### THIRD: Test the Chat

1. Go to `/chat` page
2. Check status indicators are green
3. Send a test message
4. Verify response and database storage

---

## Quick Reference

### Supabase SQL Commands

**Check if tables exist:**

```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public';
```

**Check table structure:**

```sql
SELECT column_name, data_type FROM information_schema.columns
WHERE table_name = 'conversations';
```

**Delete a table (if you need to restart):**

```sql
DROP TABLE IF EXISTS user_intents CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS conversations CASCADE;
```

---

## Troubleshooting

### Error: "Relation 'conversations' does not exist"

**Cause:** Table not created yet
**Fix:** Run the "Create Tables" SQL in Supabase SQL Editor

### Error: "Permission denied" or "violates row-level security"

**Cause:** RLS policies not set or too restrictive
**Fix:** Run the "RLS Policies" SQL to allow public access

### Error: "function increment_message_count does not exist"

**Cause:** Helper function not created
**Fix:** Run the "Helper Function" SQL

### AI Not Responding

**Cause:** HuggingFace API key issue or rate limit
**Fix:** Check `/api/config-status` endpoint - huggingface should show "✓ configured"

### Chat History Not Saving

**Cause:** Supabase tables don't exist or RLS policies blocking access
**Fix:**

1. Verify tables exist in Supabase Table Editor
2. Check RLS policies are set to allow public access
3. Check browser console for specific errors

---

## Environment Variables Already Set

These are already configured in your Docker environment. **No action needed:**

```
✅ VITE_SUPABASE_URL=https://gznrqwegosaynvtklpzz.supabase.co
✅ VITE_SUPABASE_ANON_KEY=[configured]
✅ SUPABASE_SERVICE_ROLE_KEY=[configured]
✅ VITE_HUGGINGFACE_API_KEY=[configured]
✅ VITE_HUGGINGFACE_MODEL=google/flan-t5-large
✅ VITE_SHOPIFY_STORE_DOMAIN=c30a6c-57.myshopify.com
✅ SHOPIFY_ADMIN_API_TOKEN=[configured]
✅ GMAIL_USER=ritvik@mayinbrands.com
✅ GMAIL_APP_PASSWORD=[configured]
✅ VITE_ADMIN_EMAILS=ritvik@mayinbrands.com,mohit@mayinbrands.com
✅ VITE_SUPPORT_EMAIL=support@mayinbrands.com
✅ VITE_SUPPORT_PHONE=+91-9039075533
✅ VITE_SUPPORT_HOURS=Monday-Friday, 9 AM - 5 PM IST
✅ VITE_HUMAN_AGENT_AVAILABLE_HOURS=10-17
✅ VITE_HUMAN_AGENT_TIMEZONE=Asia/Kolkata
✅ VITE_APP_URL=http://localhost:3000
```

---

## Summary

### What's Already Done ✅

- Environment variables configured in Docker
- Code updated to use environment configuration
- Development server running

### What You Need to Do ⚠️

1. **Create Supabase database tables** (Most Important!)
   - conversations table
   - messages table
   - user_intents table
   - RLS policies
   - Helper function

2. **Verify configuration is loaded**
   - Check `/api/config-status` endpoint
   - Check browser console logs

3. **Test the chat integration**
   - Navigate to `/chat`
   - Send a test message
   - Verify response and storage

---

## Next: Follow the Steps Above

Start with **Step 2: Set Up Supabase Database** and run the SQL commands. Once done, the application will be fully functional! 🚀

Need help? Check the file `ENV_SETUP.md` for detailed troubleshooting.
