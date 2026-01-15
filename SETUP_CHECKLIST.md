# 📋 Setup Checklist

## Status Overview

```
┌─────────────────────────────────────────────────────────┐
│  WHAT'S DONE          │  WHAT YOU NEED TO DO           │
├─────────────────────────────────────────────────────────┤
│ ✅ Environment Vars   │ ⚠️  CREATE SUPABASE TABLES    │
│ ✅ Code Updated       │ ⚠️  RUN SQL QUERIES           │
│ ✅ Dev Server Running │ ⚠️  TEST THE SETUP            │
│ ✅ Config Module      │                               │
│ ✅ Documentation      │                               │
└─────────────────────────────────────────────────────────┘
```

---

## 📌 One Critical Task

### ⚠️ CREATE SUPABASE DATABASE TABLES

**Status:** PENDING
**Importance:** CRITICAL
**Time:** 5 minutes

**What to do:**

1. Go to https://supabase.com
2. Open your project: **gznrqwegosaynvtklpzz**
3. Click **SQL Editor**
4. Copy & paste [this SQL](#sql-to-run)
5. Click **Run**
6. ✅ Done!

---

## ✅ Checklist

### Before Setup

- [x] Environment variables configured
- [x] Dev server running
- [x] Supabase project exists
- [x] HuggingFace API key obtained
- [x] Code prepared

### During Setup

- [ ] **→ Open Supabase** (https://supabase.com)
- [ ] **→ Go to SQL Editor**
- [ ] **→ Copy SQL from below**
- [ ] **→ Paste into SQL Editor**
- [ ] **→ Click Run**
- [ ] **→ Verify tables created**

### After Setup

- [ ] Open `/chat` page
- [ ] Send a test message
- [ ] Receive AI response
- [ ] Message saved in database
- [ ] ✅ Application working!

---

## 📝 SQL To Run

Copy everything below and paste into Supabase SQL Editor:

```sql
-- === CREATE TABLES ===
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

-- === CREATE INDEXES ===
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_user_intents_conversation_id ON user_intents(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);

-- === ENABLE RLS ===
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_intents ENABLE ROW LEVEL SECURITY;

-- === CREATE POLICIES ===
CREATE POLICY "Allow public access to conversations" ON conversations FOR SELECT USING (true);
CREATE POLICY "Allow public insert to conversations" ON conversations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to conversations" ON conversations FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public access to messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Allow public insert to messages" ON messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to messages" ON messages FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public access to user_intents" ON user_intents FOR SELECT USING (true);
CREATE POLICY "Allow public insert to user_intents" ON user_intents FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update to user_intents" ON user_intents FOR UPDATE USING (true) WITH CHECK (true);

-- === CREATE HELPER FUNCTION ===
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

---

## 🎯 Steps Explained

### Step 1: Open Supabase (1 min)

1. Go to https://supabase.com
2. Click "Sign In"
3. Enter your credentials
4. Select project `gznrqwegosaynvtklpzz`

### Step 2: Access SQL Editor (1 min)

1. Left sidebar → Click "SQL Editor"
2. Should see empty editor

### Step 3: Copy SQL (1 min)

1. Copy the SQL from the section above
2. Paste into SQL Editor

### Step 4: Execute SQL (1 min)

1. Click **"Run"** button (or Ctrl+Enter)
2. Should show "Executed successfully"

### Step 5: Verify (1 min)

1. Left sidebar → Click "Table Editor"
2. Should see 3 tables:
   - `conversations`
   - `messages`
   - `user_intents`

---

## ✨ After Setup

### Test the Application

1. Open: http://localhost:8080/chat
2. Send message: "Hello"
3. Should get response from AI
4. Message appears in chat history

### Check Database

1. Supabase Table Editor
2. Click `conversations` table
3. Should see 1 row (your test conversation)
4. Click `messages` table
5. Should see your message and bot response

---

## 📊 Configuration Status

### Environment Variables

| Service       | Status | Note                      |
| ------------- | ------ | ------------------------- |
| Supabase      | ✅ SET | URL + Keys configured     |
| HuggingFace   | ✅ SET | API key + Model set       |
| Shopify       | ✅ SET | Store domain + Token      |
| Gmail         | ✅ SET | User + App password       |
| Admin/Support | ✅ SET | All contact info          |
| App           | ✅ SET | Running at localhost:8080 |

### Code Status

| Component     | Status     | Note                       |
| ------------- | ---------- | -------------------------- |
| Config Module | ✅ READY   | env-config.ts created      |
| Dev Server    | ✅ RUNNING | npm run dev working        |
| Chat Page     | ✅ READY   | Waiting for DB             |
| API Endpoints | ✅ READY   | /api/config-status working |

### Database Status

| Item                | Status     | Action     |
| ------------------- | ---------- | ---------- |
| Supabase Project    | ✅ EXISTS  | None       |
| Conversations Table | ⚠️ MISSING | **CREATE** |
| Messages Table      | ⚠️ MISSING | **CREATE** |
| User Intents Table  | ⚠️ MISSING | **CREATE** |
| RLS Policies        | ⚠️ MISSING | **CREATE** |
| Helper Function     | ⚠️ MISSING | **CREATE** |

---

## 🆘 Troubleshooting

### Q: Where do I find my Supabase project?

**A:** https://supabase.com → Sign in → Select "gznrqwegosaynvtklpzz"

### Q: What if I see "Executed successfully" but no tables?

**A:** Refresh the page. Tables should appear in Table Editor.

### Q: Can I copy-paste the SQL in parts?

**A:** Yes, but run all at once is better. Or run in this order:

1. Create Tables
2. Create Indexes
3. Enable RLS
4. Create Policies
5. Create Function

### Q: What if I get an error?

**A:** Check `REQUIRED_SETUP_STEPS.md` → Troubleshooting

### Q: Is my environment safe?

**A:** Yes! No secrets in code, all in environment variables.

---

## 📚 Documentation

| Document                    | When to Read                 |
| --------------------------- | ---------------------------- |
| **QUICK_START.md**          | First - quick overview       |
| **SETUP_CHECKLIST.md**      | This file - visual checklist |
| **REQUIRED_SETUP_STEPS.md** | Detailed step-by-step        |
| **ENV_SETUP.md**            | Troubleshooting problems     |
| **README_ENVIRONMENT.md**   | Understanding the setup      |

---

## 🚀 Ready?

```
┌──────────────────────────────────────────┐
│  1. Open https://supabase.com             │
│  2. Select project gznrqwegosaynvtklpzz  │
│  3. Go to SQL Editor                      │
│  4. Copy SQL from above                   │
│  5. Paste & Click Run                     │
│  6. Go to /chat and test                  │
│                                          │
│  ✅ Done in 5 minutes!                    │
└──────────────────────────────────────────┘
```

---

## Quick Links

- **Supabase:** https://supabase.com
- **Your Project:** https://supabase.com/dashboard
- **Docs:** `REQUIRED_SETUP_STEPS.md`
- **Troubleshooting:** `ENV_SETUP.md`

---

**Status:** Ready to setup! 🎉
**Next Action:** Create Supabase tables (5 min task)
