import axios from 'axios';
import { OPENAI_API_KEY } from '@env';

/**
 * Generate personalized health tips based on nutrition data
 */
export const generateNutritionHealthTips = async (nutritionEntries, dailyTotals, dailyPercentages, dailyGoals, selectedDate) => {
  try {
    console.log('Generating nutrition health tips...');
    
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-api-key-here') {
      console.log('No OpenAI API key found, using demo health tips');
      return getDemoHealthTips(nutritionEntries, dailyTotals, dailyPercentages, dailyGoals);
    }

    // Prepare nutrition data for analysis
    const analysisData = prepareNutritionDataForAnalysis(nutritionEntries, dailyTotals, dailyPercentages, dailyGoals, selectedDate);
    
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a nutrition expert providing personalized health advice. Analyze the user's daily food intake and provide specific, actionable health tips. Focus on:

            1. **Protein Optimization**: Suggest ways to increase protein if low, or better protein sources
            2. **Healthy Swaps**: Replace unhealthy ingredients with better alternatives  
            3. **Sugar Reduction**: Identify hidden sugars and suggest lower-sugar alternatives
            4. **Healthy Fats**: Replace seed oils (canola, soybean, corn oil) with healthier options (olive oil, avocado oil, coconut oil)
            5. **Micronutrient Balance**: Suggest foods to fill nutritional gaps
            6. **Meal Timing**: Advice on meal distribution and timing
            
            Provide 3-5 specific, actionable tips. Be encouraging and practical. Use emojis appropriately. Focus on realistic changes they can make based on their actual food choices.`
          },
          {
            role: 'user',
            content: `Analyze my nutrition for ${selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} and provide personalized health tips:

${analysisData}

Please provide specific, actionable health tips to improve my nutrition based on what I actually ate.`
          }
        ],
        max_tokens: 600,
        temperature: 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const tips = response.data.choices[0].message.content;
    console.log('Generated health tips successfully');
    
    return {
      tips,
      generatedAt: new Date().toISOString(),
      date: selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    };

  } catch (error) {
    console.error('Error generating health tips:', error);
    
    if (error.response?.status === 401) {
      throw new Error('Invalid OpenAI API key. Please check your .env file.');
    } else if (error.response?.status === 429) {
      throw new Error('OpenAI API rate limit reached. Please try again later.');
    }
    
    // Fallback to demo tips
    console.log('Falling back to demo health tips');
    return getDemoHealthTips(nutritionEntries, dailyTotals, dailyPercentages, dailyGoals);
  }
};

/**
 * Prepare nutrition data for AI analysis
 */
const prepareNutritionDataForAnalysis = (nutritionEntries, dailyTotals, dailyPercentages, dailyGoals, selectedDate) => {
  let analysisText = `**Daily Nutrition Summary:**\n`;
  
  if (dailyTotals && dailyTotals.count > 0) {
    analysisText += `• ${dailyTotals.calories} calories (${dailyPercentages?.calories || 0}% of ${dailyGoals.calories} goal)\n`;
    analysisText += `• ${dailyTotals.protein}g protein (${dailyPercentages?.protein || 0}% of ${dailyGoals.protein}g goal)\n`;
    analysisText += `• ${dailyTotals.carbs}g carbs (${dailyPercentages?.carbs || 0}% of ${dailyGoals.carbs}g goal)\n`;
    analysisText += `• ${dailyTotals.fat}g fat (${dailyPercentages?.fat || 0}% of ${dailyGoals.fat}g goal)\n`;
    analysisText += `• ${dailyTotals.fiber}g fiber (${dailyPercentages?.fiber || 0}% of ${dailyGoals.fiber}g goal)\n`;
    analysisText += `• ${dailyTotals.sugar}g sugar\n\n`;
  } else {
    analysisText += `No food entries for this day.\n\n`;
  }
  
  analysisText += `**Foods Consumed:**\n`;
  
  if (nutritionEntries && nutritionEntries.length > 0) {
    nutritionEntries.forEach((entry, index) => {
      const time = new Date(entry.timestamp).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      });
      analysisText += `${index + 1}. ${entry.name} (${time})\n`;
      analysisText += `   - ${entry.calories} cal, ${entry.protein}g protein, ${entry.carbs}g carbs, ${entry.fat}g fat\n`;
      if (entry.serving_size) {
        analysisText += `   - Serving: ${entry.serving_size}\n`;
      }
      if (entry.notes && !entry.notes.includes('not-food')) {
        analysisText += `   - Notes: ${entry.notes}\n`;
      }
      analysisText += `\n`;
    });
  } else {
    analysisText += `No foods logged for this day.\n\n`;
  }
  
  // Add deficiency analysis
  analysisText += `**Nutritional Analysis:**\n`;
  if (dailyPercentages) {
    if (dailyPercentages.protein < 80) {
      analysisText += `• LOW PROTEIN: Only ${dailyPercentages.protein}% of daily goal\n`;
    }
    if (dailyPercentages.fiber < 60) {
      analysisText += `• LOW FIBER: Only ${dailyPercentages.fiber}% of daily goal\n`;
    }
    if (dailyTotals?.sugar > 50) {
      analysisText += `• HIGH SUGAR: ${dailyTotals.sugar}g consumed\n`;
    }
    if (dailyPercentages.calories > 110) {
      analysisText += `• EXCESS CALORIES: ${dailyPercentages.calories}% of daily goal\n`;
    }
  }
  
  return analysisText;
};

/**
 * Demo health tips when OpenAI is not available
 */
const getDemoHealthTips = (nutritionEntries, dailyTotals, dailyPercentages, dailyGoals) => {
  let tips = `🥗 **Personalized Health Tips**\n\n`;
  
  // Analyze current intake and provide specific tips
  if (!dailyTotals || dailyTotals.count === 0) {
    tips += `📝 **Getting Started:**\n• Start logging your meals to get personalized nutrition advice\n• Aim for balanced meals with protein, healthy fats, and vegetables\n• Focus on whole, unprocessed foods\n\n`;
  } else {
    // Protein tips
    if (dailyPercentages?.protein < 80) {
      tips += `💪 **Boost Your Protein:**\n• Add Greek yogurt, eggs, or lean meat to meals\n• Try protein-rich snacks like nuts or cottage cheese\n• Consider a protein smoothie with whey or plant protein\n\n`;
    }
    
    // Healthy swaps
    tips += `🔄 **Healthy Swaps:**\n• Replace seed oils (canola, soybean) with olive oil or avocado oil\n• Choose whole grains over refined carbs\n• Swap sugary drinks for water with lemon or herbal tea\n\n`;
    
    // Sugar reduction
    if (dailyTotals.sugar > 50) {
      tips += `🍯 **Reduce Sugar:**\n• Replace processed snacks with fresh fruit\n• Use stevia or monk fruit instead of regular sugar\n• Check labels for hidden sugars in sauces and dressings\n\n`;
    }
    
    // General health tips
    tips += `🌟 **General Tips:**\n• Eat the rainbow - include colorful vegetables\n• Stay hydrated with 8+ glasses of water daily\n• Practice mindful eating and proper portion sizes\n`;
  }
  
  return {
    tips,
    generatedAt: new Date().toISOString(),
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
  };
};

export default { generateNutritionHealthTips };
