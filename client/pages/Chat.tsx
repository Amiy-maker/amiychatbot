import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Send, ArrowLeft, Leaf, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getContextualAIResponse,
  testHuggingFaceConnection,
  type Message as AIMessage,
} from "@/lib/huggingface-service";
import {
  createConversation,
  saveMessage,
  saveUserIntent,
  testSupabaseConnection,
} from "@/lib/supabase-conversations";
import { detectIntent } from "@/lib/intent-detector";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  type: "user" | "bot";
  content: string;
  timestamp: Date;
  intentId?: string;
  error?: string;
}

export default function Chat() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "bot",
      content:
        "Hi there! 👋 I'm your Amiy Naturals AI Care Assistant. I'm here to help with questions about wellness, Ayurveda, digestion, stress, skin, or anything related to your health. What's on your mind today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [dbConnected, setDbConnected] = useState(false);
  const [aiConnected, setAiConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize conversation and check connections
  useEffect(() => {
    const initChat = async () => {
      try {
        // Test Hugging Face connection
        const hfConnected = await testHuggingFaceConnection();
        setAiConnected(hfConnected);

        if (!hfConnected) {
          setError(
            "Hugging Face API key not configured. Please set VITE_HUGGINGFACE_API_KEY in your .env file.",
          );
          toast({
            title: "⚠️ AI Service Not Connected",
            description:
              "Set VITE_HUGGINGFACE_API_KEY in .env to enable LiquidAI.",
            variant: "destructive",
          });
        }

        // Test Supabase connection
        const dbConnected = await testSupabaseConnection();
        setDbConnected(dbConnected);

        if (dbConnected && hfConnected) {
          // Create new conversation
          const conversation = await createConversation();
          setConversationId(conversation.id);
          toast({
            title: "✅ All systems connected",
            description: "LiquidAI and database learning enabled.",
          });
        }
      } catch (error) {
        console.error("Chat initialization error:", error);
        if (error instanceof Error) {
          setError(error.message);
        }
      }
    };

    initChat();
  }, [toast]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim()) return;

    if (!aiConnected) {
      toast({
        title: "❌ AI Service Not Available",
        description: "Please configure Hugging Face API key to chat.",
        variant: "destructive",
      });
      return;
    }

    const userContent = input;

    // Add user message to UI
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: userContent,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setError(null);

    // Save user message to database
    if (dbConnected && conversationId) {
      try {
        await saveMessage(conversationId, "user", userContent);
      } catch (error) {
        console.error("Error saving user message:", error);
      }
    }

    try {
      // Build conversation history for context (excluding the first greeting)
      const conversationHistory: AIMessage[] = messages
        .slice(1) // Skip the initial bot greeting
        .map((msg) => ({
          role:
            msg.type === "user" ? ("user" as const) : ("assistant" as const),
          content: msg.content,
        }));

      // Get contextual response from OpenAI with full conversation history
      const botContent = await getContextualAIResponse(
        userContent,
        conversationHistory,
      );

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: botContent,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);

      // Save bot message and detect intent
      if (dbConnected && conversationId) {
        try {
          await saveMessage(conversationId, "bot", botContent);

          const intentMatch = detectIntent(userContent);
          const intentId = await saveUserIntent(
            conversationId,
            userContent,
            botContent,
            intentMatch.intent,
            intentMatch.category,
          );

          // Store intentId for feedback later
          setMessages((prev) => {
            const updated = [...prev];
            const lastBot = updated[updated.length - 1];
            if (lastBot && lastBot.type === "bot") {
              lastBot.intentId = intentId.id;
            }
            return updated;
          });
        } catch (error) {
          console.error("Error saving message/intent:", error);
        }
      }
    } catch (error) {
      console.error("Error getting AI response:", error);

      let errorMessage = "Failed to get response. Try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
        setError(errorMessage);
      }

      const errorBotMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content:
          "Sorry, I encountered an issue processing your request. Please try again. 😊",
        timestamp: new Date(),
        error: errorMessage,
      };

      setMessages((prev) => [...prev, errorBotMessage]);

      toast({
        title: "❌ Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Error Banner */}
      {error && (
        <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-3 flex items-gap gap-2">
          <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
          <p className="text-sm text-destructive flex-1">{error}</p>
          <button
            onClick={() => setError(null)}
            className="text-xs text-destructive hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-border bg-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="p-2 hover:bg-secondary/20 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">
                  Amiy Naturals
                </p>
                <p className="text-xs text-muted-foreground">
                  Wellness Assistant
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  aiConnected ? "bg-green-500" : "bg-red-500",
                )}
              />
              <span className="text-xs text-muted-foreground">
                {aiConnected ? "LiquidAI 💧" : "Offline"}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">•</span>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  dbConnected ? "bg-green-500" : "bg-amber-500",
                )}
              />
              <span className="text-xs text-muted-foreground">
                {dbConnected ? "Learning" : "Offline"}
              </span>
            </div>
            <button className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition">
              Info
            </button>
          </div>
        </div>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3 animate-fade-in",
                message.type === "user" ? "justify-end" : "justify-start",
              )}
            >
              {message.type === "bot" && (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Leaf className="w-5 h-5 text-primary" />
                </div>
              )}

              <div
                className={cn(
                  "max-w-md lg:max-w-lg px-4 py-3 rounded-lg",
                  message.type === "user"
                    ? "bg-primary text-white rounded-br-none"
                    : message.error
                      ? "bg-destructive/10 text-destructive rounded-bl-none border border-destructive/30"
                      : "bg-secondary/20 text-foreground rounded-bl-none border border-secondary/30",
                )}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {message.content}
                </p>
                {message.error && (
                  <p className="text-xs mt-2 text-destructive/70">
                    Error: {message.error}
                  </p>
                )}
                <p
                  className={cn(
                    "text-xs mt-2",
                    message.type === "user"
                      ? "text-white/70"
                      : message.error
                        ? "text-destructive/70"
                        : "text-muted-foreground",
                  )}
                >
                  {message.timestamp.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Leaf className="w-5 h-5 text-primary" />
              </div>
              <div className="bg-secondary/20 text-foreground rounded-lg rounded-bl-none px-4 py-3 border border-secondary/30">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-white sticky bottom-0">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask me anything about wellness, Ayurveda, or our products..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              className={cn(
                "flex-1 px-4 py-3 rounded-lg border border-border bg-white",
                "text-foreground placeholder-muted-foreground",
                "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-all",
              )}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className={cn(
                "px-4 py-3 rounded-lg font-semibold transition-all",
                "flex items-center justify-center gap-2",
                "bg-primary hover:bg-primary/90 text-white",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "shadow-sm hover:shadow-md",
              )}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>

          {/* Quick Actions */}
          <div className="mt-4 pt-4 border-t border-border/50">
            <p className="text-xs text-muted-foreground mb-3">Quick topics:</p>
            <div className="flex flex-wrap gap-2">
              {[
                "Period Pain Relief",
                "Better Digestion",
                "Stress & Sleep",
                "Glowing Skin",
                "Muscle Care",
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setInput(topic)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium",
                    "bg-secondary/20 text-primary border border-secondary/30",
                    "hover:bg-secondary/30 transition-colors",
                  )}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Note */}
          <p className="text-xs text-muted-foreground mt-4 text-center">
            💚 Not a doctor — for serious concerns, consult a healthcare
            professional
          </p>
        </div>
      </div>
    </div>
  );
}
