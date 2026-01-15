import { supabase } from "./supabase";

// Auto-detect which table name to use
let CONVERSATIONS_TABLE = "conversations"; // Default
let TABLE_DETECTED = false;

export interface Conversation {
  id: string;
  user_id?: string;
  started_at: string;
  total_messages: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  type: "user" | "bot";
  content: string;
  created_at: string;
}

export interface UserIntent {
  id: string;
  conversation_id: string;
  user_message: string;
  detected_intent: string;
  category: string;
  bot_response: string;
  user_satisfaction?: number;
  created_at: string;
}

/**
 * Detect which table exists in Supabase
 * Tries "conversations" first, then falls back to "chat_sessions"
 */
async function detectTableName(): Promise<string> {
  if (TABLE_DETECTED) {
    return CONVERSATIONS_TABLE;
  }

  try {
    // Try to query the "conversations" table
    const { error: conversationsError } = await supabase
      .from("conversations")
      .select("id")
      .limit(1);

    if (!conversationsError) {
      CONVERSATIONS_TABLE = "conversations";
      TABLE_DETECTED = true;
      console.log("✅ Using table: conversations");
      return CONVERSATIONS_TABLE;
    }

    // If "conversations" doesn't exist, try "chat_sessions"
    const { error: chatSessionsError } = await supabase
      .from("chat_sessions")
      .select("id")
      .limit(1);

    if (!chatSessionsError) {
      CONVERSATIONS_TABLE = "chat_sessions";
      TABLE_DETECTED = true;
      console.log("✅ Using table: chat_sessions");
      return CONVERSATIONS_TABLE;
    }

    // Neither table exists
    console.error(
      "❌ Neither 'conversations' nor 'chat_sessions' table found. Create tables in Supabase.",
    );
    throw new Error(
      "Database tables not found. See START_HERE.md for setup instructions.",
    );
  } catch (error) {
    console.error("Error detecting table name:", error);
    throw error;
  }
}

/**
 * Start a new conversation
 */
export async function createConversation(
  userId?: string,
): Promise<Conversation> {
  try {
    const tableName = await detectTableName();

    const { data, error } = await supabase
      .from(tableName)
      .insert([{ user_id: userId || null }])
      .select()
      .single();

    if (error) {
      console.error("Error creating conversation:", error);
      throw error;
    }

    return data as Conversation;
  } catch (error) {
    console.error("Failed to create conversation:", error);
    throw error;
  }
}

/**
 * Save a message to a conversation
 */
export async function saveMessage(
  conversationId: string,
  type: "user" | "bot",
  content: string,
): Promise<Message> {
  try {
    const tableName = await detectTableName();

    const { data, error } = await supabase
      .from("messages")
      .insert([
        {
          conversation_id: conversationId,
          type,
          content,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error saving message:", error);
      throw error;
    }

    // Try to update message count (might not exist in all schemas)
    try {
      await supabase.rpc("increment_message_count", {
        conversation_id: conversationId,
      });
    } catch (rpcError) {
      // RPC might not exist - that's okay
      console.debug("Message count increment skipped:", rpcError);
    }

    return data as Message;
  } catch (error) {
    console.error("Failed to save message:", error);
    throw error;
  }
}

/**
 * Detect and save user intent
 * The AI will classify what the user is asking about
 */
export async function saveUserIntent(
  conversationId: string,
  userMessage: string,
  botResponse: string,
  detectedIntent: string,
  category: string,
): Promise<UserIntent> {
  try {
    const { data, error } = await supabase
      .from("user_intents")
      .insert([
        {
          conversation_id: conversationId,
          user_message: userMessage,
          detected_intent: detectedIntent,
          category: category,
          bot_response: botResponse,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error saving user intent:", error);
      throw error;
    }

    return data as UserIntent;
  } catch (error) {
    console.error("Failed to save user intent:", error);
    throw error;
  }
}

/**
 * Save user satisfaction feedback (1-5 rating)
 */
export async function saveSatisfactionFeedback(
  intentId: string,
  rating: number,
): Promise<UserIntent> {
  try {
    if (rating < 1 || rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }

    const { data, error } = await supabase
      .from("user_intents")
      .update({ user_satisfaction: rating })
      .eq("id", intentId)
      .select()
      .single();

    if (error) {
      console.error("Error saving feedback:", error);
      throw error;
    }

    return data as UserIntent;
  } catch (error) {
    console.error("Failed to save feedback:", error);
    throw error;
  }
}

/**
 * Get all conversations for analytics
 */
export async function getConversationHistory(
  userId?: string,
): Promise<Conversation[]> {
  try {
    const tableName = await detectTableName();

    let query = supabase.from(tableName).select("*");

    if (userId) {
      query = query.eq("user_id", userId);
    }

    const { data, error } = await query.order("started_at", {
      ascending: false,
    });

    if (error) {
      console.error("Error fetching conversations:", error);
      throw error;
    }

    return (data || []) as Conversation[];
  } catch (error) {
    console.error("Failed to fetch conversations:", error);
    throw error;
  }
}

/**
 * Get all messages from a conversation
 */
export async function getConversationMessages(
  conversationId: string,
): Promise<Message[]> {
  try {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching messages:", error);
      throw error;
    }

    return (data || []) as Message[];
  } catch (error) {
    console.error("Failed to fetch messages:", error);
    throw error;
  }
}

/**
 * Get user intents for analytics and learning
 */
export async function getUserIntents(
  conversationId?: string,
  limit: number = 100,
): Promise<UserIntent[]> {
  try {
    let query = supabase.from("user_intents").select("*");

    if (conversationId) {
      query = query.eq("conversation_id", conversationId);
    }

    const { data, error } = await query
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching user intents:", error);
      throw error;
    }

    return (data || []) as UserIntent[];
  } catch (error) {
    console.error("Failed to fetch user intents:", error);
    throw error;
  }
}

/**
 * TEST FUNCTION: Check if Supabase connection works
 */
export async function testSupabaseConnection(): Promise<boolean> {
  try {
    // First check if credentials are set
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!url || !key) {
      console.error(
        "❌ Supabase credentials not found in environment variables",
      );
      console.error(
        "Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env",
      );
      return false;
    }

    console.log("📍 Testing Supabase connection to:", url);

    // Try to detect table
    const tableName = await detectTableName();

    // Try a simple select
    const { data, error } = await supabase
      .from(tableName)
      .select("id")
      .limit(1);

    if (error) {
      console.error("❌ Supabase connection test failed");
      console.error("Error message:", error.message);
      console.error("Error code:", error.code);

      if (
        error.message &&
        error.message.includes("relation") &&
        error.message.includes("does not exist")
      ) {
        console.error(
          "⚠️ The tables don't exist. Please run the SQL setup in Supabase.",
        );
        console.error("See START_HERE.md for instructions.");
      } else if (error.message && error.message.includes("permission")) {
        console.error(
          "⚠️ Permission denied. Check Row Level Security (RLS) policies in Supabase.",
        );
      }

      return false;
    }

    console.log("✅ Supabase connection successful!");
    console.log("📊 Using table:", tableName);
    return true;
  } catch (error) {
    console.error("❌ Supabase test exception:", error);
    if (error instanceof Error) {
      console.error("Error message:", error.message);
    }
    return false;
  }
}
