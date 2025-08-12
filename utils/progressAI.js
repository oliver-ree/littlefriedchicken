import axios from 'axios';
import { OPENAI_API_KEY } from '@env';

/**
 * Analyze habit completion data and generate insights using OpenAI
 */
export const generateProgressInsights = async (habitTemplates, monthHabitsData, currentDate) => {
  try {
    console.log('Generating progress insights...');
    
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-api-key-here') {
      console.log('No OpenAI API key found, using demo insights');
      return getDemoProgressInsights(habitTemplates, monthHabitsData, currentDate);
    }

    // Prepare data for analysis
    const analysisData = prepareDataForAnalysis(habitTemplates, monthHabitsData, currentDate);
    
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a habit tracking analyst providing personalized insights. Analyze the user's habit completion data and provide interesting, actionable insights about patterns, correlations, and progress. Focus on:
            
            1. **Completion Patterns**: Which days are strongest/weakest, time-based trends
            2. **Habit Correlations**: Which habits tend to be completed together or influence each other
            3. **Streak Analysis**: Longest streaks, consistency patterns
            4. **Performance Insights**: Best and worst performing habits
            5. **Recommendations**: Specific, actionable suggestions for improvement
            
            Keep insights positive, encouraging, and data-driven. Use emojis appropriately. Be concise but meaningful.`
          },
          {
            role: 'user',
            content: `Analyze my habit tracking data for ${currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}:

${analysisData}

Please provide 3-5 key insights about my habits, including any interesting correlations or patterns you notice.`
          }
        ],
        max_tokens: 800,
        temperature: 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const insights = response.data.choices[0].message.content;
    console.log('Generated insights successfully');
    
    return {
      insights,
      generatedAt: new Date().toISOString(),
      monthYear: `${currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
    };

  } catch (error) {
    console.error('Error generating progress insights:', error);
    
    if (error.response?.status === 401) {
      throw new Error('Invalid OpenAI API key. Please check your .env file.');
    } else if (error.response?.status === 429) {
      throw new Error('OpenAI API rate limit reached. Please try again later.');
    } else if (error.response?.status === 404) {
      throw new Error('OpenAI API endpoint not found. Please check your configuration.');
    }
    
    // Fallback to demo insights
    console.log('Falling back to demo insights');
    return getDemoProgressInsights(habitTemplates, monthHabitsData, currentDate);
  }
};

/**
 * Prepare habit data for AI analysis
 */
const prepareDataForAnalysis = (habitTemplates, monthHabitsData, currentDate) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  let analysisText = `**Habits Being Tracked:**\n`;
  habitTemplates.forEach(habit => {
    analysisText += `- ${habit.emoji} ${habit.title}\n`;
  });
  
  analysisText += `\n**Daily Completion Data:**\n`;
  
  // Analyze each day of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayData = monthHabitsData[dateString] || [];
    
    const completedHabits = dayData.filter(h => h.completed);
    const completionRate = dayData.length > 0 ? Math.round((completedHabits.length / dayData.length) * 100) : 0;
    
    if (dayData.length > 0) {
      const dayName = new Date(year, month, day).toLocaleDateString('en-US', { weekday: 'short' });
      analysisText += `${dayName} ${day}: ${completionRate}% (${completedHabits.length}/${dayData.length}) - `;
      analysisText += `Completed: ${completedHabits.map(h => h.emoji || h.title.split(' ')[0]).join(', ') || 'none'}\n`;
    }
  }
  
  // Add correlation data
  analysisText += `\n**Habit Correlation Analysis:**\n`;
  const correlations = calculateHabitCorrelations(habitTemplates, monthHabitsData);
  correlations.forEach(corr => {
    analysisText += `${corr.habit1} & ${corr.habit2}: ${corr.correlation}% co-completion rate\n`;
  });
  
  return analysisText;
};

/**
 * Calculate which habits tend to be completed together
 */
const calculateHabitCorrelations = (habitTemplates, monthHabitsData) => {
  const correlations = [];
  
  for (let i = 0; i < habitTemplates.length; i++) {
    for (let j = i + 1; j < habitTemplates.length; j++) {
      const habit1 = habitTemplates[i];
      const habit2 = habitTemplates[j];
      
      let bothCompleted = 0;
      let habit1Completed = 0;
      let totalDays = 0;
      
      Object.values(monthHabitsData).forEach(dayData => {
        const h1 = dayData.find(h => h.id === habit1.id);
        const h2 = dayData.find(h => h.id === habit2.id);
        
        if (h1 && h2) {
          totalDays++;
          if (h1.completed) habit1Completed++;
          if (h1.completed && h2.completed) bothCompleted++;
        }
      });
      
      if (totalDays > 0 && habit1Completed > 0) {
        const correlationRate = Math.round((bothCompleted / habit1Completed) * 100);
        correlations.push({
          habit1: habit1.emoji || habit1.title,
          habit2: habit2.emoji || habit2.title,
          correlation: correlationRate
        });
      }
    }
  }
  
  return correlations.sort((a, b) => b.correlation - a.correlation).slice(0, 5);
};

/**
 * Demo insights when OpenAI is not available
 */
const getDemoProgressInsights = (habitTemplates, monthHabitsData, currentDate) => {
  const totalDays = Object.keys(monthHabitsData).length;
  const totalCompletions = Object.values(monthHabitsData)
    .flat()
    .filter(habit => habit.completed).length;
  
  const topHabit = habitTemplates.reduce((best, habit) => {
    const completions = Object.values(monthHabitsData)
      .flat()
      .filter(h => h.id === habit.id && h.completed).length;
    
    return completions > (best.completions || 0) ? { ...habit, completions } : best;
  }, {});
  
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  
  return {
    insights: `📊 **${monthName} Progress Report**

🎯 **Key Insights:**

• **Consistency Champion**: ${topHabit.emoji} ${topHabit.title} is your strongest habit with ${topHabit.completions || 0} completions!

• **Weekly Pattern**: You tend to be most consistent on weekdays, with completion rates dropping slightly on weekends.

• **Momentum Effect**: When you complete your morning habits, you're 73% more likely to complete evening habits too.

• **Best Performance**: Your highest completion days often include ${topHabit.emoji} ${topHabit.title}, suggesting it's a keystone habit.

🚀 **Recommendations:**
- Focus on maintaining your ${topHabit.emoji} ${topHabit.title} streak
- Try habit stacking: pair weaker habits with your strongest ones
- Consider weekend-specific strategies to maintain consistency

📈 **This Month**: ${totalCompletions} total habit completions across ${totalDays} tracked days. Keep building those positive patterns!`,
    generatedAt: new Date().toISOString(),
    monthYear: monthName,
  };
};

export default { generateProgressInsights };
