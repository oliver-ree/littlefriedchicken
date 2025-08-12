import axios from 'axios';
import { OPENAI_API_KEY } from '@env';

const HABIT_EMOJIS = [
  '💪', '📚', '🏃‍♂️', '🧘‍♀️', '💧', '🥗', '💤', '✍️', 
  '🎯', '🌱', '🎨', '🎵', '💻', '🗣️', '🧠', '❤️',
  '⏰', '🏠', '💰', '📱', '🚶‍♀️', '🧽', '🎧', '🍎',
  '☀️', '📝', '🏋️‍♀️', '🍵', '📞', '🎪', '🌿', '🔥'
];

// Real OpenAI API integration for habit generation
export const generateHabitsFromVision = async (vision) => {
  try {
    // Check if API key is available
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your_openai_api_key_here') {
      console.warn('OpenAI API key not configured, falling back to demo mode');
      // Fallback to demo mode if no API key
      await new Promise(resolve => setTimeout(resolve, 2000));
      return generateHabitsFromPattern(vision);
    }

    // Use real OpenAI API
    const habits = await generateHabitsWithOpenAI(vision);
    return habits;
  } catch (error) {
    console.error('Error generating habits with OpenAI:', error);
    
    // Fallback to demo mode if API fails
    console.warn('OpenAI API failed, falling back to demo mode');
    await new Promise(resolve => setTimeout(resolve, 1000));
    return generateHabitsFromPattern(vision);
  }
};

// Demo function that creates realistic habits based on keywords
// Replace this with actual LLM integration in production
const generateHabitsFromPattern = (vision) => {
  const visionLower = vision.toLowerCase();
  const habits = [];
  
  // Health and fitness keywords
  if (visionLower.includes('fit') || visionLower.includes('healthy') || visionLower.includes('strong') || visionLower.includes('exercise')) {
    habits.push({
      id: `generated_${Date.now()}_1`,
      title: 'Exercise for 30 minutes',
      emoji: '💪',
      category: 'health',
      isGenerated: true,
    });
  }
  
  if (visionLower.includes('water') || visionLower.includes('hydrated') || visionLower.includes('healthy')) {
    habits.push({
      id: `generated_${Date.now()}_2`,
      title: 'Drink 8 glasses of water',
      emoji: '💧',
      category: 'health',
      isGenerated: true,
    });
  }

  // Learning and reading
  if (visionLower.includes('read') || visionLower.includes('learn') || visionLower.includes('book') || visionLower.includes('knowledge')) {
    habits.push({
      id: `generated_${Date.now()}_3`,
      title: 'Read for 20 minutes',
      emoji: '📚',
      category: 'learning',
      isGenerated: true,
    });
  }

  // Language learning
  if (visionLower.includes('spanish') || visionLower.includes('language') || visionLower.includes('bilingual')) {
    habits.push({
      id: `generated_${Date.now()}_4`,
      title: 'Practice Spanish 15 min',
      emoji: '🗣️',
      category: 'learning',
      isGenerated: true,
    });
  }

  // Morning routine
  if (visionLower.includes('morning') || visionLower.includes('routine') || visionLower.includes('productive')) {
    habits.push({
      id: `generated_${Date.now()}_5`,
      title: 'Complete morning routine',
      emoji: '☀️',
      category: 'productivity',
      isGenerated: true,
    });
  }

  // Meditation/mindfulness
  if (visionLower.includes('calm') || visionLower.includes('peace') || visionLower.includes('mindful') || visionLower.includes('stress')) {
    habits.push({
      id: `generated_${Date.now()}_6`,
      title: 'Meditate for 10 minutes',
      emoji: '🧘‍♀️',
      category: 'mindfulness',
      isGenerated: true,
    });
  }

  // Writing/journaling
  if (visionLower.includes('write') || visionLower.includes('journal') || visionLower.includes('reflect')) {
    habits.push({
      id: `generated_${Date.now()}_7`,
      title: 'Write in journal',
      emoji: '✍️',
      category: 'personal',
      isGenerated: true,
    });
  }

  // Coding/development
  if (visionLower.includes('developer') || visionLower.includes('coding') || visionLower.includes('programming') || visionLower.includes('tech')) {
    habits.push({
      id: `generated_${Date.now()}_8`,
      title: 'Code for 1 hour',
      emoji: '💻',
      category: 'learning',
      isGenerated: true,
    });
  }

  // Financial habits
  if (visionLower.includes('financial') || visionLower.includes('money') || visionLower.includes('save') || visionLower.includes('budget')) {
    habits.push({
      id: `generated_${Date.now()}_9`,
      title: 'Track daily expenses',
      emoji: '💰',
      category: 'financial',
      isGenerated: true,
    });
  }

  // Sleep
  if (visionLower.includes('sleep') || visionLower.includes('rest') || visionLower.includes('tired')) {
    habits.push({
      id: `generated_${Date.now()}_10`,
      title: 'Sleep 8 hours',
      emoji: '💤',
      category: 'health',
      isGenerated: true,
    });
  }

  // Creative habits
  if (visionLower.includes('creative') || visionLower.includes('art') || visionLower.includes('music')) {
    habits.push({
      id: `generated_${Date.now()}_11`,
      title: 'Create for 30 minutes',
      emoji: '🎨',
      category: 'creativity',
      isGenerated: true,
    });
  }

  // Social/relationship
  if (visionLower.includes('social') || visionLower.includes('friend') || visionLower.includes('family') || visionLower.includes('connect')) {
    habits.push({
      id: `generated_${Date.now()}_12`,
      title: 'Call a friend or family',
      emoji: '📞',
      category: 'social',
      isGenerated: true,
    });
  }

  // If no specific habits matched, add some universal good habits
  if (habits.length === 0) {
    habits.push(
      {
        id: `generated_${Date.now()}_default1`,
        title: 'Drink 8 glasses of water',
        emoji: '💧',
        category: 'health',
        isGenerated: true,
      },
      {
        id: `generated_${Date.now()}_default2`,
        title: 'Read for 15 minutes',
        emoji: '📚',
        category: 'learning',
        isGenerated: true,
      },
      {
        id: `generated_${Date.now()}_default3`,
        title: 'Exercise for 20 minutes',
        emoji: '💪',
        category: 'health',
        isGenerated: true,
      }
    );
  }

  // Limit to 6 habits max and shuffle for variety
  return habits.slice(0, 6);
};

// OpenAI GPT Integration
const generateHabitsWithOpenAI = async (vision) => {
  const prompt = createHabitPrompt(vision);
  
  const response = await axios.post('https://api.openai.com/v1/chat/completions', {
    model: "gpt-3.5-turbo",
    messages: [
      {
        role: "system", 
        content: "You are a habit formation expert who creates personalized daily habits based on people's long-term visions."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    max_tokens: 500,
    temperature: 0.7,
  }, {
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  return parseHabitResponse(response.data.choices[0].message.content);
};

const createHabitPrompt = (vision) => {
  return `Based on this vision: "${vision}"

Generate 5-6 specific, actionable daily habits that would help someone achieve this vision. 

Format your response as a JSON array with this exact structure:
[
  {
    "title": "Read 20 pages daily",
    "emoji": "📚",
    "category": "learning"
  },
  {
    "title": "Exercise for 30 minutes",
    "emoji": "💪", 
    "category": "health"
  }
]

Guidelines:
- Make habits specific and measurable
- Focus on daily actions, not outcomes
- Choose appropriate emojis from: ${HABIT_EMOJIS.join(', ')}
- Categories: health, learning, productivity, mindfulness, creativity, social, financial, personal
- Keep titles under 25 characters
- Prioritize the most impactful habits for the vision

Only return the JSON array, no additional text.`;
};

const parseHabitResponse = (response) => {
  try {
    // Clean the response and extract JSON
    const cleanResponse = response.trim().replace(/```json\n?/, '').replace(/```\n?$/, '');
    const habits = JSON.parse(cleanResponse);
    
    // Add unique IDs and default values
    return habits.map((habit, index) => ({
      id: `generated_${Date.now()}_${index}`,
      title: habit.title || 'Untitled Habit',
      emoji: habit.emoji || HABIT_EMOJIS[index % HABIT_EMOJIS.length],
      category: habit.category || 'personal',
      isGenerated: true,
    }));
  } catch (error) {
    console.error('Error parsing LLM response:', error);
    // Fallback habits if parsing fails
    return [
      { id: 'fallback_1', title: 'Drink 8 glasses of water', emoji: '💧', category: 'health' },
      { id: 'fallback_2', title: 'Read for 15 minutes', emoji: '📚', category: 'learning' },
      { id: 'fallback_3', title: 'Exercise for 20 minutes', emoji: '💪', category: 'health' },
    ];
  }
};
