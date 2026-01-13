/**
 * Detect user intent from their message
 * This helps the AI learn what topics users are interested in
 */

interface IntentMatch {
  intent: string;
  category: string;
  confidence: number;
}

const INTENT_KEYWORDS = {
  digestion: {
    category: "Gut Health",
    keywords: [
      "digestion",
      "bloating",
      "constipation",
      "stomach",
      "gut",
      "acidity",
      "indigestion",
      "diarrhea",
      "ibs",
      "food",
      "eat",
      "digest",
      "bowel",
    ],
  },
  period: {
    category: "Women's Wellness",
    keywords: [
      "period",
      "menstrual",
      "period pain",
      "pms",
      "cramps",
      "period cramps",
      "menstruation",
      "cycle",
      "hormonal",
      "hormone",
    ],
  },
  stress: {
    category: "Mental Wellness",
    keywords: [
      "stress",
      "anxiety",
      "anxious",
      "panic",
      "nervous",
      "worry",
      "worried",
      "tension",
      "mental",
      "mind",
      "calm",
      "relax",
      "relaxation",
    ],
  },
  sleep: {
    category: "Sleep & Rest",
    keywords: [
      "sleep",
      "insomnia",
      "sleepless",
      "tired",
      "fatigue",
      "rest",
      "bed",
      "night",
      "morning",
      "awake",
      "energy",
    ],
  },
  skin: {
    category: "Skin Health",
    keywords: [
      "skin",
      "acne",
      "pimple",
      "zit",
      "eczema",
      "psoriasis",
      "rash",
      "face",
      "glow",
      "wrinkles",
      "dry",
      "oily",
      "sensitive",
      "cream",
    ],
  },
  muscle: {
    category: "Muscle & Pain",
    keywords: [
      "muscle",
      "pain",
      "ache",
      "soreness",
      "sore",
      "back",
      "neck",
      "shoulder",
      "joint",
      "arthritis",
      "cramp",
      "injury",
      "strain",
      "sprain",
    ],
  },
  immunity: {
    category: "Immunity",
    keywords: [
      "immunity",
      "immune",
      "cold",
      "flu",
      "cough",
      "fever",
      "virus",
      "infection",
      "sick",
      "illness",
      "health",
      "protect",
      "strengthen",
    ],
  },
  energy: {
    category: "Energy & Vitality",
    keywords: [
      "energy",
      "tired",
      "fatigue",
      "sluggish",
      "weak",
      "strength",
      "stamina",
      "endurance",
      "boost",
      "vitality",
      "vigor",
    ],
  },
  products: {
    category: "Products",
    keywords: [
      "product",
      "buy",
      "purchase",
      "order",
      "price",
      "cost",
      "muscle mercy",
      "gut reset",
      "period pacifier",
      "tranquil tonic",
      "acne sos",
    ],
  },
};

/**
 * Detect intent from user message
 * Returns the detected intent and confidence level
 */
export function detectIntent(userMessage: string): IntentMatch {
  const message = userMessage.toLowerCase();

  let bestMatch: IntentMatch = {
    intent: "general",
    category: "General Wellness",
    confidence: 0,
  };

  // Check each intent category
  for (const [intent, config] of Object.entries(INTENT_KEYWORDS)) {
    let matchCount = 0;

    // Count keyword matches
    for (const keyword of config.keywords) {
      if (message.includes(keyword)) {
        matchCount++;
      }
    }

    // Calculate confidence (0-1)
    const confidence = Math.min(matchCount / config.keywords.length, 1);

    // Update best match if this has higher confidence
    if (confidence > bestMatch.confidence) {
      bestMatch = {
        intent,
        category: config.category,
        confidence: Math.round(confidence * 100) / 100,
      };
    }
  }

  return bestMatch;
}

/**
 * Get top intents for analytics
 */
export function getTopIntents(
  intents: Array<{ intent: string }>,
  limit: number = 5
) {
  const counts: Record<string, number> = {};

  for (const item of intents) {
    counts[item.intent] = (counts[item.intent] || 0) + 1;
  }

  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([intent, count]) => ({ intent, count }));
}

/**
 * Get intent distribution for analytics
 */
export function getIntentDistribution(
  intents: Array<{ intent: string }>
): Record<string, number> {
  const distribution: Record<string, number> = {};

  for (const item of intents) {
    distribution[item.intent] = (distribution[item.intent] || 0) + 1;
  }

  return distribution;
}
