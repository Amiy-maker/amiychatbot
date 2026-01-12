// Product knowledge base
const products = {
  "muscle-mercy": {
    name: "Muscle Mercy",
    emoji: "💪",
    description: "Supports joint flexibility and muscle comfort",
    benefits: ["muscle recovery", "joint flexibility", "muscle comfort"],
  },
  "gut-reset": {
    name: "Gut Reset",
    emoji: "🌿",
    description: "Supports healthy digestion and reduces bloating",
    benefits: ["digestion", "bloating", "constipation", "gut health", "agni"],
  },
  "period-pacifier": {
    name: "Period Pacifier",
    emoji: "🌸",
    description: "Supports hormonal balance and period comfort",
    benefits: ["period pain", "pms", "hormonal balance", "menstrual"],
  },
  "tranquil-tonic": {
    name: "Tranquil Tonic",
    emoji: "🧘",
    description: "Supports relaxation, sleep, and stress relief",
    benefits: ["stress", "anxiety", "sleep", "relaxation", "calm"],
  },
  "acne-sos": {
    name: "Acne SOS",
    emoji: "✨",
    description: "Supports clear, healthy skin from within",
    benefits: ["acne", "skin", "inflammation", "pimples", "breakouts"],
  },
};

// Ayurveda concepts
const ayurvedaKnowledge: Record<string, string> = {
  doshas:
    "The three doshas (Vata, Pitta, Kapha) are foundational to Ayurveda. They represent different energies and qualities in your body. Vata is movement & creativity, Pitta is transformation & heat, Kapha is stability & grounding.",
  agni:
    "Agni is your digestive fire in Ayurveda. Strong agni means great digestion; weak agni leads to poor digestion and a buildup called 'ama' (toxins). Strengthening agni is key to many health issues.",
  ama: "Ama is undigested food that accumulates when your digestion (agni) is weak. It's the root cause of many health problems. The goal is to clear ama through better digestion and targeted herbs.",
  vata:
    "Vata dosha governs movement, creativity, and communication. When imbalanced, it can cause anxiety, dry skin, constipation, or scattered thoughts. Balance Vata with warm, grounding foods and routines.",
  pitta:
    "Pitta dosha governs transformation, heat, and metabolism. When high, it can cause inflammation, acne, anger, or digestive fire that's too strong. Balance Pitta with cooling foods and practices.",
  kapha:
    "Kapha dosha governs structure, stability, and lubrication. When imbalanced, it can cause heaviness, sluggishness, or excess mucus. Balance Kapha with warm, light, and stimulating practices.",
};

// Response patterns
const responsePatterns = [
  {
    keywords: ["period", "menstrual", "pms", "cramp", "cycle"],
    response:
      "Period discomfort is often about Vata imbalance and weak blood circulation in Ayurveda. Here's what helps:\n\n• Warm foods (soups, stews) over cold\n• Stay hydrated with warm water\n• Light, gentle movement like yoga\n• Avoid caffeine & processed foods during your cycle\n\nMany women find **Period Pacifier** helpful for supporting hormonal balance and comfort during their cycle. 🌸",
    productKey: "period-pacifier",
  },
  {
    keywords: ["digestion", "bloating", "constipation", "gas", "gut"],
    response:
      "Bloating and poor digestion usually point to weak agni (digestive fire) in Ayurveda. Try this:\n\n• Eat slowly & chew well\n• Sip ginger tea before meals to kindle agni\n• Avoid heavy, oily foods\n• Walk 5 min after eating\n• Warm, light meals work best\n\nIf bloating is frequent, **Gut Reset** can gently support your digestion and agni. 🌿",
    productKey: "gut-reset",
  },
  {
    keywords: ["stress", "anxiety", "sleep", "insomnia", "calm", "worry"],
    response:
      "Stress and poor sleep often mean excess Vata (movement) in your system. Here's how to settle it:\n\n• Establish a bedtime routine (same time daily)\n• Warm milk or herbal teas before bed\n• Gentle yoga or breathing exercises (pranayama)\n• Avoid screens 30 min before sleep\n• Keep your space cool & dark\n\n**Tranquil Tonic** is designed to support relaxation and healthy sleep patterns naturally. 🧘",
    productKey: "tranquil-tonic",
  },
  {
    keywords: [
      "acne",
      "pimple",
      "skin",
      "breakout",
      "inflammation",
      "oily skin",
    ],
    response:
      "Acne usually stems from Pitta imbalance (too much heat) affecting your digestion and skin. Try this:\n\n• Avoid spicy, fried, & greasy foods\n• Stay hydrated with room-temperature water\n• Eat cooling foods (coconut, cucumber)\n• Sleep well (skin heals at night)\n• Manage stress (directly affects skin)\n\n**Acne SOS** works from inside out by supporting clear, healthy skin. ✨",
    productKey: "acne-sos",
  },
  {
    keywords: [
      "muscle",
      "joint",
      "pain",
      "ache",
      "flexibility",
      "soreness",
    ],
    response:
      "Muscle or joint discomfort often comes from weak circulation or Vata imbalance. Here's natural support:\n\n• Warm sesame oil massage (abhyanga) helps\n• Gentle stretching & movement\n• Anti-inflammatory spices (turmeric, ginger)\n• Rest & recovery time\n• Stay hydrated\n\n**Muscle Mercy** helps support muscle recovery and joint flexibility naturally. 💪",
    productKey: "muscle-mercy",
  },
  {
    keywords: ["dosha", "vata", "pitta", "kapha", "constitution"],
    response:
      "Great question! The three doshas are Ayurveda's core concept:\n\n**Vata** = Air & Space (movement, creativity, communication)\n**Pitta** = Fire & Water (transformation, metabolism, heat)\n**Kapha** = Water & Earth (structure, stability, lubrication)\n\nMost people are a mix of all three. When one is out of balance, health issues arise. Curious what your dominant dosha might be? I can help guide you! 🙏",
  },
  {
    keywords: ["agni", "digestive fire", "digestion"],
    response:
      "Agni is your digestive fire — it's central to Ayurvedic wellness! 🔥\n\nStrong agni = excellent digestion, energy, clear skin\nWeak agni = slow digestion, bloating, brain fog, dull skin\n\nTo strengthen agni:\n• Eat warm, freshly cooked food\n• Drink ginger tea before meals\n• Eat at regular times\n• Avoid cold drinks with meals\n• Chew well\n\nWhen agni is strong, your body absorbs nutrients better and prevents the buildup of 'ama' (toxins).",
  },
  {
    keywords: ["ama", "toxins", "buildup"],
    response:
      "Ama is undigested food and toxins that accumulate when your agni (digestive fire) is weak. It's the root cause of many issues!\n\nSigns of ama:\n• Brain fog\n• Sluggishness\n• Skin problems\n• Bloating\n• Achy joints\n\nTo clear ama:\n• Strengthen your agni (warm foods, ginger tea)\n• Eat light, easy-to-digest meals\n• Practice gentle movement\n• Stay hydrated\n• Reduce processed foods\n\nThis takes time, but your body will thank you! 💚",
  },
];

// Generate contextual responses
function getContextualResponse(input: string): string {
  const lowerInput = input.toLowerCase();

  // Check for pattern matches
  for (const pattern of responsePatterns) {
    if (pattern.keywords.some((keyword) => lowerInput.includes(keyword))) {
      return pattern.response;
    }
  }

  // Check for Ayurveda knowledge questions
  for (const [concept, explanation] of Object.entries(ayurvedaKnowledge)) {
    if (lowerInput.includes(concept)) {
      return `${explanation}\n\nIs there a specific health concern related to this? I'm here to help! 🙏`;
    }
  }

  // Default friendly response
  const defaultResponses = [
    "That's a great question! 🙂 Could you tell me more about what you're experiencing? Are you dealing with digestion issues, stress, skin concerns, hormonal balance, or something else? That way I can give you more personalized guidance.",
    "I'd love to help with that! Can you share a bit more context? For example:\n• Are you experiencing any discomfort or symptoms?\n• How long has this been going on?\n• Any other health concerns I should know about?\n\nMore details help me give better guidance! 💚",
    "Thanks for asking! While I don't have specific knowledge about that, I'm here to help with Ayurvedic wellness, digestion, stress, sleep, skin, and our products. Is there anything in those areas I can support you with?",
    "That's interesting! 🤔 To give you the best Ayurvedic guidance, could you connect this to your health or wellness? For example:\n• Does it affect your digestion, sleep, or energy?\n• Does it relate to stress or emotional balance?\n• Are you noticing any physical symptoms?\n\nI'm here to guide you toward balance! 🙏",
  ];

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

export function getAIResponse(userInput: string): string {
  if (!userInput.trim()) {
    return "I didn't catch that. Could you ask your question again? 😊";
  }

  return getContextualResponse(userInput);
}
