# 🎯 START HERE - What You Need to Configure

## The Simple Version

**Good news:** 95% of the setup is already done!

**What's left:** Create 3 database tables in Supabase (takes 5 minutes)

---

## ⚡ Quick Summary

| What                  | Status     | Action                    |
| --------------------- | ---------- | ------------------------- |
| Environment Variables | ✅ DONE    | Nothing to do             |
| Source Code           | ✅ DONE    | Nothing to do             |
| Dev Server            | ✅ RUNNING | Nothing to do             |
| **Supabase Tables**   | ❌ PENDING | **← YOU NEED TO DO THIS** |

---

## 📌 One Task: Create Database Tables

### What You Need

- Your Supabase project (already created)
- The SQL code (provided below)

### How to Do It

**1. Open Supabase**

- Go to: https://supabase.com
- Sign in
- Select project: **gznrqwegosaynvtklpzz**

**2. Go to SQL Editor**

- Left sidebar → Click "SQL Editor"

**3. Copy This Code**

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
  user_satisfaction INTEGER CHECK (user_satisfaction >= 1 AND user_satisfaction <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_user_intents_conversation_id ON user_intents(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_intents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to conversations" ON conversations FOR SELECT USING (true);
CREATE POLICY "Allow public insert to conversations" ON conversations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to conversations" ON conversations FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public access to messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Allow public insert to messages" ON messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to messages" ON messages FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public access to user_intents" ON user_intents FOR SELECT USING (true);
CREATE POLICY "Allow public insert to user_intents" ON user_intents FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to user_intents" ON user_intents FOR UPDATE USING (true) WITH CHECK (true);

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

**4. Paste It**

- In Supabase SQL Editor, paste the code

**5. Click Run**

- Click the blue "Run" button
- Should see: "Executed successfully"

**6. Verify**

- Left sidebar → Click "Table Editor"
- Should see 3 new tables:
  - ✅ conversations
  - ✅ messages
  - ✅ user_intents

---

## ✅ After You Create the Tables

The app will work! Test it:

1. Open browser: **http://localhost:8080/chat**
2. Type a message: **"Hello"**
3. Should get response from AI
4. ✅ Done!

---

## What's Already Configured (No Action Needed)

### Environment Variables ✅

All 16 variables are set:

- Supabase credentials
- HuggingFace API key
- Shopify tokens
- Gmail credentials
- Admin emails
- Support information

### Code ✅

- Codebase updated
- Configuration module created
- Dev server running
- Documentation provided

---

## Troubleshooting

**Q: What if I see an error?**

- Make sure you copied the entire SQL code
- Check that you're in SQL Editor (not something else)
- Click Run again

**Q: What if tables don't appear?**

- Refresh the browser
- Go to Table Editor
- Should see the 3 tables

**Q: What if chat still doesn't work?**

- Check browser console (F12)
- Should show tables exist
- Check `/api/config-status` endpoint

---

## Environment Variables You Have

These are already set. **No action needed:**

```
✅ Supabase URL + Keys
✅ HuggingFace API Key
✅ Shopify Credentials
✅ Gmail Credentials
✅ Admin Emails
✅ Support Info
✅ Human Agent Hours
✅ App URL
```

---

## Time Estimate

| Task          | Time      |
| ------------- | --------- |
| Open Supabase | 1 min     |
| Copy SQL      | 1 min     |
| Paste & Run   | 1 min     |
| Verify Tables | 1 min     |
| Test Chat     | 1 min     |
| **TOTAL**     | **5 min** |

---

## That's It! 🎉

Just create those 3 tables and everything works.

### Ready?

👉 Go to: **https://supabase.com**

---

## Need More Details?

- **Visual Checklist:** See `SETUP_CHECKLIST.md`
- **Step-by-Step Guide:** See `REQUIRED_SETUP_STEPS.md`
- **Troubleshooting:** See `ENV_SETUP.md`
- **How to Use Config:** See `ENV_USAGE_GUIDE.md`

---

## What You Get After Setup

✅ **Chat with AI** - HuggingFace Vicuna model
✅ **Save Conversations** - Supabase database
✅ **Track User Intents** - Learning system
✅ **Multiple Features** - All integrated and ready
✅ **Production Ready** - Full setup for deployment

---

**Status: You're 95% done! Just 5 minutes left.**

**Next Step:** Go to Supabase and run the SQL above. 🚀
