import axios from 'axios';
import { OPENAI_API_KEY } from '@env';

/**
 * Analyze food image using OpenAI Vision API
 */
export const analyzeFoodImage = async (imageUri) => {
  try {
    // Debug: Check if API key is loaded
    console.log('API Key available:', OPENAI_API_KEY ? 'Yes' : 'No');
    console.log('API Key length:', OPENAI_API_KEY ? OPENAI_API_KEY.length : 0);
    
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your_openai_api_key_here') {
      return {
        success: false,
        error: 'OpenAI API key is not configured. Please add your API key to the .env file.'
      };
    }
    
    // Convert image to base64
    const base64Image = await convertImageToBase64(imageUri);
    
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this image and provide detailed nutritional information. Return ONLY a JSON object with this exact structure:

{
  "name": "Food name (e.g., 'Grilled Chicken Salad')",
  "calories": number,
  "protein": number,
  "fat": number,
  "carbs": number,
  "fiber": number,
  "sugar": number,
  "health_score": number,
  "improvement_tip": "One specific, actionable tip to make this meal healthier",
  "confidence": "high/medium/low",
  "serving_size": "estimated serving size (e.g., '1 cup', '150g')",
  "notes": "Any additional observations about the food"
}

IMPORTANT INSTRUCTIONS:

HEALTH SCORE (0-100 scale):
- Evaluate the overall nutritional quality of the food
- 90-100: Exceptionally healthy (leafy greens, lean proteins, nuts, whole grains)
- 80-89: Very healthy (fruits, vegetables, lean meats, fish)
- 70-79: Healthy with minor issues (whole grain bread, dairy)
- 60-69: Moderately healthy (mixed dishes with vegetables)
- 40-59: Poor (processed foods, high sugar, refined carbs)
- 20-39: Very poor (fast food, candy, sugary drinks)
- 0-19: Terrible (deep fried, heavily processed junk food)

Consider these factors:
• Nutrient density (vitamins, minerals, fiber)
• Processing level (whole vs processed)
• Sugar content (natural vs added)
• Healthy fats vs unhealthy fats
• Protein quality
• Fiber content
• Overall balance

IMPROVEMENT TIP:
- Provide ONE specific, actionable tip to improve this exact meal
- Make it contextual to what you see in the image
- Examples:
  * "Add spinach or kale for more iron and vitamins"
  * "Replace the white bread with whole grain for better fiber"
  * "Use olive oil instead of the butter for healthier fats"
  * "Add some nuts or seeds for healthy fats and protein"
  * "Reduce the portion size and add more vegetables"
  * "Choose grilled instead of fried preparation"
- Be specific to the actual food shown, not generic advice

- If this is clearly FOOD: Provide accurate nutritional analysis with confidence "high", "medium", or "low"
- If this is clearly NOT FOOD (person, animal, object, etc.): Be creative and funny! Give it a humorous food-like name based on what it looks like, set confidence to "not-food", put all nutritional values as 0, and health_score as 0. Examples:
  * Dog with curly hair → "Little Fried Chicken"
  * Fluffy cat → "Cotton Candy Cloud"
  * Houseplant → "Organic Leafy Greens"
  * Person's face → "Fresh Peach" or "Roasted Potato"
  * Smartphone → "Chocolate Bar"
  * Pillow → "Marshmallow Supreme"
- Use your creativity to find funny food resemblances while keeping it lighthearted and family-friendly!

Provide nutritional values in grams except calories. For real food, be as accurate as possible based on typical serving sizes.`
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                  detail: "high"
                }
              }
            ]
          }
        ],
        max_tokens: 500,
        temperature: 0.1
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const analysisText = response.data.choices[0].message.content;
    console.log('Raw OpenAI response:', analysisText);
    
    // Parse the JSON response
    try {
      // Clean the response - sometimes OpenAI adds markdown formatting
      let cleanedText = analysisText.trim();
      
      // Remove markdown code blocks if present
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      const nutritionData = JSON.parse(cleanedText);
      
      // Validate that we have the required fields
      if (!nutritionData.name || typeof nutritionData.calories !== 'number') {
        throw new Error('Invalid nutrition data structure');
      }
      
      return {
        success: true,
        data: nutritionData
      };
    } catch (parseError) {
      console.error('Error parsing nutrition analysis:', parseError);
      console.error('Raw text that failed to parse:', analysisText);
      return {
        success: false,
        error: 'Failed to parse nutrition analysis'
      };
    }

  } catch (error) {
    console.error('Error analyzing food image:', error);
    console.error('Error details:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      return {
        success: false,
        error: 'OpenAI API key is invalid or missing'
      };
    } else if (error.response?.status === 404) {
      return {
        success: false,
        error: 'OpenAI model not found. Please check the model name.'
      };
    } else if (error.response?.status === 429) {
      return {
        success: false,
        error: 'OpenAI API rate limit exceeded. Please try again later.'
      };
    } else {
      return {
        success: false,
        error: `Failed to analyze image: ${error.response?.status || error.message}`
      };
    }
  }
};

/**
 * Convert image URI to base64
 */
const convertImageToBase64 = async (imageUri) => {
  try {
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result.split(',')[1]; // Remove data:image/jpeg;base64, prefix
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting image to base64:', error);
    throw error;
  }
};

/**
 * Demo/fallback nutrition analysis (for when API is not available)
 */
export const getDemoNutritionAnalysis = (imageUri) => {
  const demoFoods = [
    {
      name: "Mixed Green Salad",
      calories: 150,
      protein: 8,
      fat: 12,
      carbs: 10,
      fiber: 4,
      sugar: 6,
      health_score: 85,
      improvement_tip: "Add grilled chicken or chickpeas for more protein and staying power",
      confidence: "medium",
      serving_size: "1 large bowl",
      notes: "Appears to contain mixed greens, tomatoes, and dressing"
    },
    {
      name: "Grilled Chicken Breast",
      calories: 285,
      protein: 53,
      fat: 6,
      carbs: 0,
      fiber: 0,
      sugar: 0,
      health_score: 92,
      improvement_tip: "Pair with colorful vegetables like broccoli or bell peppers for more vitamins",
      confidence: "high",
      serving_size: "6 oz portion",
      notes: "Lean protein, appears well-cooked"
    },
    {
      name: "Pasta with Marinara",
      calories: 350,
      protein: 12,
      fat: 8,
      carbs: 65,
      fiber: 4,
      sugar: 8,
      health_score: 68,
      improvement_tip: "Add lean protein like grilled chicken and extra vegetables to balance the carbs",
      confidence: "medium",
      serving_size: "1.5 cups",
      notes: "Appears to be whole wheat pasta with tomato-based sauce"
    },
    {
      name: "Little Fried Chicken",
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      fiber: 0,
      sugar: 0,
      health_score: 0,
      improvement_tip: "Maybe try scanning actual food instead of your adorable pet! 🐕",
      confidence: "not-food",
      serving_size: "1 adorable portion",
      notes: "Suspiciously fluffy and making cute noises. May contain 100% good boy energy."
    },
    {
      name: "Cotton Candy Cloud",
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      fiber: 0,
      sugar: 0,
      health_score: 0,
      improvement_tip: "Consider replacing with actual cotton candy... wait, that's not healthier! 🐱",
      confidence: "not-food",
      serving_size: "1 purring unit",
      notes: "Extremely soft texture, tends to move around on its own. Warning: may cause spontaneous 'aww' reactions."
    },
    {
      name: "Chocolate Bar Pro Max",
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      fiber: 0,
      sugar: 0,
      health_score: 0,
      improvement_tip: "Try scanning the healthy snack you're probably avoiding instead! 📱",
      confidence: "not-food",
      serving_size: "1 sleek rectangle",
      notes: "Remarkably thin and shiny. Occasionally lights up and makes notification sounds. Not recommended for actual consumption."
    }
  ];

  const randomFood = demoFoods[Math.floor(Math.random() * demoFoods.length)];
  
  return {
    success: true,
    data: randomFood
  };
};

/**
 * Calculate daily nutrition recommendations based on user profile
 * This is a simplified version - in a real app you'd want user input for age, weight, activity level, etc.
 */
export const getDailyNutritionGoals = () => {
  return {
    calories: 2000,
    protein: 150,  // grams
    fat: 65,       // grams  
    carbs: 250,    // grams
    fiber: 25,     // grams
    sugar: 50      // grams (max recommended)
  };
};

/**
 * Calculate nutrition percentages based on daily goals
 */
export const calculateNutritionPercentages = (nutrition, goals) => {
  return {
    calories: Math.round((nutrition.calories / goals.calories) * 100),
    protein: Math.round((nutrition.protein / goals.protein) * 100),
    fat: Math.round((nutrition.fat / goals.fat) * 100),
    carbs: Math.round((nutrition.carbs / goals.carbs) * 100),
    fiber: Math.round((nutrition.fiber / goals.fiber) * 100),
    sugar: Math.round((nutrition.sugar / goals.sugar) * 100)
  };
};
