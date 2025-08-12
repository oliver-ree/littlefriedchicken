import axios from 'axios';
import { OPENAI_API_KEY } from '@env';

// Pre-defined coaching responses for demo mode
const COACHING_RESPONSES = {
  motivation: [
    "Remember, every small step counts! The key is consistency, not perfection. Even if you miss a day, just get back on track tomorrow.",
    "You're building something incredible - new neural pathways that will serve you for life. Each time you complete a habit, you're literally rewiring your brain for success.",
    "Think about your future self. How will they thank you for the habits you're building today? You're investing in the person you want to become."
  ],
  consistency: [
    "Start smaller if you need to! Instead of 30 minutes of exercise, try 5 minutes. Instead of reading a whole chapter, try just one page. Small habits compound into big results.",
    "Try habit stacking - attach your new habit to something you already do. For example: 'After I brush my teeth, I'll do 5 push-ups' or 'After I have my morning coffee, I'll write in my journal.'",
    "Track your progress visually. Seeing those green squares fill up in your habit tracker is incredibly motivating! Celebrate your wins, no matter how small."
  ],
  routine: [
    "A great morning routine sets the tone for your entire day. Start with 3 simple habits: make your bed, drink a glass of water, and spend 5 minutes on something that energizes you.",
    "The key to a successful routine is preparation the night before. Lay out your workout clothes, prepare your breakfast, and set your intentions. Make it as easy as possible to succeed.",
    "Begin with a 'keystone habit' - one that naturally leads to other good behaviors. For many people, exercise is a keystone habit that leads to better eating, better sleep, and more productivity."
  ],
  goals: [
    "Break your big goals into tiny, actionable daily habits. Want to write a book? Commit to writing just 100 words a day. Want to get fit? Start with a 10-minute walk daily.",
    "Use the 1% better principle - focus on getting just 1% better each day rather than dramatic changes. Small improvements compound into remarkable results over time.",
    "Set process goals, not just outcome goals. Instead of 'lose 20 pounds,' focus on 'eat vegetables with every meal' or 'walk for 20 minutes daily.'"
  ],
  setbacks: [
    "Setbacks are part of the journey, not the end of it. What matters isn't that you stumbled - it's that you get back up. Tomorrow is a fresh start.",
    "Analyze what led to the setback without judging yourself harshly. Was it too ambitious? Poor planning? External circumstances? Learn from it and adjust your approach.",
    "Consider the 'never miss twice' rule. If you miss one day, make it a priority to get back on track the next day. Don't let one missed day become a missed week."
  ]
};

// Keywords for pattern matching
const KEYWORDS = {
  motivation: ['motivation', 'motivated', 'inspire', 'inspiration', 'drive', 'energy', 'enthusiasm', 'why'],
  consistency: ['consistency', 'consistent', 'daily', 'routine', 'regular', 'habit', 'stick', 'maintain'],
  routine: ['routine', 'morning', 'evening', 'schedule', 'structure', 'plan', 'organize'],
  goals: ['goal', 'goals', 'target', 'objective', 'achieve', 'accomplish', 'success', 'progress'],
  setbacks: ['fail', 'failed', 'miss', 'missed', 'struggle', 'struggling', 'difficult', 'hard', 'setback', 'quit']
};

export const getCoachingResponse = async (userMessage, currentHabits, conversationHistory) => {
  try {
    // Check if OpenAI API is available
    if (OPENAI_API_KEY && OPENAI_API_KEY !== 'your_openai_api_key_here') {
      return await getOpenAICoachingResponse(userMessage, currentHabits, conversationHistory);
    } else {
      return getPatternBasedResponse(userMessage, currentHabits);
    }
  } catch (error) {
    console.error('Error in coaching response:', error);
    return getPatternBasedResponse(userMessage, currentHabits);
  }
};

// Pattern-based coaching for demo mode
const getPatternBasedResponse = (userMessage, currentHabits) => {
  const message = userMessage.toLowerCase();
  
  // Analyze current habits to provide personalized advice
  const habitContext = analyzeUserHabits(currentHabits);
  
  // Determine response category based on keywords
  let category = 'motivation'; // default
  let maxMatches = 0;
  
  Object.keys(KEYWORDS).forEach(key => {
    const matches = KEYWORDS[key].filter(keyword => message.includes(keyword)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      category = key;
    }
  });
  
  // Get base response
  const responses = COACHING_RESPONSES[category];
  let response = responses[Math.floor(Math.random() * responses.length)];
  
  // Add personalized context based on user's habits
  if (habitContext.personalizedTip) {
    response += `\n\n${habitContext.personalizedTip}`;
  }
  
  // Add specific advice based on message content
  if (message.includes('morning') && currentHabits.some(h => h.title.toLowerCase().includes('exercise'))) {
    response += "\n\nI notice you have exercise in your habits - morning workouts can be incredibly effective for building consistency!";
  }
  
  if (message.includes('time') || message.includes('busy')) {
    response += "\n\nTip: Even 5 minutes counts! It's better to do something small consistently than something big sporadically.";
  }
  
  return response;
};

// Analyze user's current habits to provide context
const analyzeUserHabits = (habits) => {
  if (!habits || habits.length === 0) {
    return {
      personalizedTip: "I see you're just getting started with habits. That's exciting! Begin with just 1-2 simple habits and build from there."
    };
  }
  
  const habitTypes = {
    health: ['exercise', 'water', 'sleep', 'walk', 'run', 'gym', 'yoga'],
    learning: ['read', 'study', 'learn', 'book', 'practice'],
    productivity: ['work', 'write', 'plan', 'organize', 'focus'],
    mindfulness: ['meditate', 'journal', 'reflect', 'gratitude', 'mindful']
  };
  
  const userCategories = [];
  habits.forEach(habit => {
    const title = habit.title.toLowerCase();
    Object.keys(habitTypes).forEach(category => {
      if (habitTypes[category].some(keyword => title.includes(keyword))) {
        if (!userCategories.includes(category)) {
          userCategories.push(category);
        }
      }
    });
  });
  
  let personalizedTip = "";
  
  if (userCategories.includes('health') && userCategories.includes('mindfulness')) {
    personalizedTip = "I love that you're focusing on both physical and mental well-being! This combination creates a powerful foundation for all your other goals.";
  } else if (userCategories.includes('learning')) {
    personalizedTip = "Your commitment to learning is inspiring! Knowledge compounds just like habits - every day you learn something new, you're building on yesterday's progress.";
  } else if (habits.length > 5) {
    personalizedTip = "You're tracking quite a few habits! Remember, it's okay to start with fewer and build up gradually. Quality over quantity often works better.";
  } else {
    personalizedTip = `Looking at your ${habits.length} habit${habits.length > 1 ? 's' : ''}, you're on a great path! Consistency with these will create amazing momentum.`;
  }
  
  return { personalizedTip };
};

// OpenAI-powered coaching (when API key is available)
const getOpenAICoachingResponse = async (userMessage, currentHabits, conversationHistory) => {
  const habitsContext = currentHabits.length > 0 
    ? `User's current habits: ${currentHabits.map(h => `${h.emoji} ${h.title}`).join(', ')}`
    : "User hasn't set up any habits yet.";
  
  const recentMessages = conversationHistory.slice(-6).map(msg => 
    `${msg.isUser ? 'User' : 'Coach'}: ${msg.text}`
  ).join('\n');
  
  const prompt = `You are a supportive habit coach and motivational mentor. You help people build better habits, stay motivated, and achieve their goals.

Context:
${habitsContext}

Recent conversation:
${recentMessages}

User's current message: "${userMessage}"

Respond as a caring, knowledgeable coach. Be encouraging, practical, and personalized. Keep responses concise but meaningful (2-3 sentences). If relevant, reference their current habits. Focus on actionable advice and motivation.

Guidelines:
- Be warm and supportive
- Give specific, actionable advice
- Reference their habits when relevant
- Ask follow-up questions when appropriate
- Celebrate their progress
- Help with setbacks compassionately
- Keep it conversational and human

Response:`;

  const response = await axios.post('https://api.openai.com/v1/chat/completions', {
    model: "gpt-3.5-turbo",
    messages: [
      {
        role: "system",
        content: "You are a supportive habit coach. Be encouraging, practical, and personalized. Keep responses warm but concise."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    max_tokens: 200,
    temperature: 0.7,
  }, {
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  return response.data.choices[0].message.content.trim();
};

// Helpful coaching prompts for quick access
export const COACHING_PROMPTS = [
  "How can I stay motivated when I don't feel like it?",
  "I keep missing my habits. What should I do?",
  "Help me create a consistent morning routine",
  "How do I build habits that actually stick?",
  "I'm feeling overwhelmed by my goals",
  "What's the best way to track my progress?",
  "How can I get back on track after a setback?",
  "Help me prioritize which habits to focus on"
];

// Get a random motivational quote
export const getMotivationalQuote = () => {
  const quotes = [
    "You are what you repeatedly do. Excellence, then, is not an act, but a habit. - Aristotle",
    "The secret of getting ahead is getting started. - Mark Twain",
    "Success is the sum of small efforts repeated day in and day out. - Robert Collier",
    "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
    "The way to get started is to quit talking and begin doing. - Walt Disney"
  ];
  
  return quotes[Math.floor(Math.random() * quotes.length)];
};
