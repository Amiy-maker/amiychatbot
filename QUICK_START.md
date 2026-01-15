# ⚡ Quick Start - What You Need to Configure

## Current Status

```
✅ DONE                          ⚠️  YOU NEED TO DO
─────────────────────────────────────────────────────
✅ Environment Variables Set     ⚠️ Create Supabase Tables
✅ Code Updated                  ⚠️ Setup Database Schema
✅ Dev Server Running            ⚠️ Test Integration
```

---

## 🔴 CRITICAL TASK: Create Supabase Database Tables

Your environment variables are already configured. **The only thing missing** is the Supabase database schema.

### Quick Summary

| Item                  | Status     | Needed?               |
| --------------------- | ---------- | --------------------- |
| Supabase Project      | ✅ Exists  | No                    |
| Environment Variables | ✅ Set     | No                    |
| Database Tables       | ❌ Missing | **YES - DO THIS NOW** |
| Dev Server            | ✅ Running | No                    |

---

## What to Do (5 minutes)

### Step 1: Go to Supabase

1. Open https://supabase.com
2. Sign in
3. Select project **gznrqwegosaynvtklpzz**
4. Click **SQL Editor**

### Step 2: Copy This SQL

```sql
-- CREATE TABLES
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
  user_satisfaction INTEGER CHECK (user_satisfaction >= 1 AND user_satisfaction <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_user_intents_conversation_id ON user_intents(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_intents ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES
CREATE POLICY "Allow public access to conversations" ON conversations FOR SELECT USING (true);
CREATE POLICY "Allow public insert to conversations" ON conversations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to conversations" ON conversations FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public access to messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Allow public insert to messages" ON messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to messages" ON messages FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public access to user_intents" ON user_intents FOR SELECT USING (true);
CREATE POLICY "Allow public insert to user_intents" ON user_intents FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to user_intents" ON user_intents FOR UPDATE USING (true) WITH CHECK (true);

-- HELPER FUNCTION
CREATE OR REPLACE FUNCTION increment_message_count(conversation_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE conversations
  SET total_messages = total_messages + 1
  WHERE id = conversation_id;
END;
$$ LANGUAGE plpgsql;

GRANT EXECUTE ON FUNCTION increment_message_count(UUID) TO anon, authenticated;
```

### Step 3: Run It

1. Paste the SQL in Supabase SQL Editor
2. Click **Run**
3. Should see "Executed Successfully"

### Step 4: Verify

1. Go to **Table Editor** (left sidebar)
2. Should see 3 new tables:
   - ✅ `conversations`
   - ✅ `messages`
   - ✅ `user_intents`

### Step 5: Test

1. Open browser: http://localhost:8080/chat
2. Send a message
3. Should get response from AI
4. Message should be saved in database

---

## Environment Variables Status

### Already Configured ✅

All 16 variables are set. Here's what you have:

| Service             | Variable                         | Status |
| ------------------- | -------------------------------- | ------ |
| **Supabase**        | VITE_SUPABASE_URL                | ✅ Set |
|                     | VITE_SUPABASE_ANON_KEY           | ✅ Set |
|                     | SUPABASE_SERVICE_ROLE_KEY        | ✅ Set |
| **HuggingFace**     | VITE_HUGGINGFACE_API_KEY         | ✅ Set |
|                     | VITE_HUGGINGFACE_MODEL           | ✅ Set |
| **Shopify**         | VITE_SHOPIFY_STORE_DOMAIN        | ✅ Set |
|                     | SHOPIFY_ADMIN_API_TOKEN          | ✅ Set |
| **Gmail**           | GMAIL_USER                       | ✅ Set |
|                     | GMAIL_APP_PASSWORD               | ✅ Set |
| **Admin & Support** | VITE_ADMIN_EMAILS                | ✅ Set |
|                     | VITE_SUPPORT_EMAIL               | ✅ Set |
|                     | VITE_SUPPORT_PHONE               | ✅ Set |
|                     | VITE_SUPPORT_HOURS               | ✅ Set |
| **Human Agent**     | VITE_HUMAN_AGENT_AVAILABLE_HOURS | ✅ Set |
|                     | VITE_HUMAN_AGENT_TIMEZONE        | ✅ Set |
| **App**             | VITE_APP_URL                     | ✅ Set |

---

## Verify Everything Works

### Check 1: Configuration Endpoint

```
http://localhost:8080/api/config-status
```

Should show all services as "✓ configured"

### Check 2: Browser Console

1. Press F12
2. Go to Console tab
3. Look for "📋 Environment Configuration"
4. Should show checkmarks for all services

### Check 3: Chat Page

1. Go to `/chat`
2. Check green status indicators in header
3. Send test message
4. Should get AI response

---

## Files Provided

| File                        | Purpose                     | Read If                    |
| --------------------------- | --------------------------- | -------------------------- |
| **REQUIRED_SETUP_STEPS.md** | Detailed setup guide        | You want detailed steps    |
| **QUICK_START.md**          | This file - quick reference | You want quick overview    |
| **ENV_SETUP.md**            | Complete setup guide        | Something isn't working    |
| **ENV_USAGE_GUIDE.md**      | How to use config in code   | You're developing features |
| **README_ENVIRONMENT.md**   | Overview                    | You want context           |

---

## Common Questions

**Q: Do I need to configure environment variables?**
A: No! They're already set in the Docker environment.

**Q: What tables do I need to create?**
A: Three tables:

- `conversations` - Stores chat conversations
- `messages` - Stores individual messages
- `user_intents` - Stores user intent and learning data

**Q: Where do I create the tables?**
A: Supabase → SQL Editor (copy & paste the SQL above)

**Q: How do I know if it's working?**
A: Go to `/chat` and send a message. If you get a response and can see messages saved, it's working!

**Q: What if I get an error?**
A: Check `REQUIRED_SETUP_STEPS.md` → Troubleshooting section

---

## Timeline

| Step | Time  | Task                     |
| ---- | ----- | ------------------------ |
| 1    | 1 min | Open Supabase SQL Editor |
| 2    | 1 min | Copy & paste SQL         |
| 3    | 1 min | Click Run                |
| 4    | 1 min | Verify tables created    |
| 5    | 1 min | Test chat page           |

**Total: ~5 minutes** ⏱️

---

## Done? What's Next?

Once the database is set up:

1. ✅ **Database Schema Created**
2. ✅ **Environment Variables Configured**
3. ✅ **Services Connected**

You can now:

- 💬 Use the chat with AI
- 📊 Track conversations
- 🎯 Store user intents
- 🛍️ Use Shopify integration (when implemented)
- 📧 Send emails via Gmail (when implemented)

---

## Support

### If Something Doesn't Work

**Error: "Relation 'conversations' does not exist"**
→ You didn't create the tables yet. Do Step 2 above.

**Error: "Permission denied"**
→ RLS policies not set. Re-run the SQL (includes policies).

**Chat not responding**
→ Check `/api/config-status` - all should show "✓ configured"

**Need more help?**
→ See `REQUIRED_SETUP_STEPS.md` for detailed troubleshooting

---

## That's It! 🚀

Just create the Supabase tables and everything will work!

**Ready?** Go to https://supabase.com and copy-paste the SQL above.
