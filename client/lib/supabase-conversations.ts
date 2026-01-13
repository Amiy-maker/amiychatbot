import { supabase } from "./supabase";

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
 * Start a new conversation
 */
export async function createConversation(userId?: string): Promise<Conversation> {
  try {
    const { data, error } = await supabase
      .from("conversations")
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
  content: string
): Promise<Message> {
  try {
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

    // Update conversation total_messages count
    await supabase.rpc("increment_message_count", {
      conversation_id: conversationId,
    });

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
  category: string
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
  rating: number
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
  userId?: string
): Promise<Conversation[]> {
  try {
    let query = supabase.from("conversations").select("*");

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
  conversationId: string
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
  limit: number = 100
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
    const { data, error } = await supabase
      .from("conversations")
      .select("count(*)")
      .limit(1);

    if (error) {
      console.error("Supabase connection test failed:", error);
      return false;
    }

    console.log("✅ Supabase connection successful!");
    return true;
  } catch (error) {
    console.error("Supabase test error:", error);
    return false;
  }
}
