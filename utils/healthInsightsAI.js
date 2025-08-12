import axios from 'axios';
import { OPENAI_API_KEY } from '@env';

/**
 * Generate comprehensive health insights based on biomarker data
 */
export const generateHealthInsights = async (biomarkerCategories, healthStats) => {
  try {
    console.log('Generating health insights...');
    
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-api-key-here') {
      console.log('No OpenAI API key found, using demo health insights');
      return getDemoHealthInsights(biomarkerCategories, healthStats);
    }

    // Prepare biomarker data for analysis
    const analysisData = prepareBiomarkerDataForAnalysis(biomarkerCategories, healthStats);
    
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a comprehensive health analyst providing personalized insights based on biomarker data. Analyze the user's health metrics across all categories and provide specific, actionable insights. Focus on:

            1. **Key Health Strengths**: Areas where they're performing optimally
            2. **Priority Concerns**: Most important areas needing attention
            3. **System Connections**: How different biomarkers relate (e.g., thyroid affecting energy)
            4. **Actionable Recommendations**: Specific steps to improve suboptimal markers
            5. **Lifestyle Interventions**: Diet, exercise, sleep, stress management suggestions
            6. **Risk Assessment**: Potential health risks based on current patterns
            7. **Optimization Opportunities**: Ways to move from normal to optimal ranges

            Provide insights in a clear, organized format. Be encouraging but honest about areas needing improvement. Use medical knowledge to connect related biomarkers and explain underlying mechanisms.`
          },
          {
            role: 'user',
            content: `Analyze my comprehensive health profile and provide detailed insights:

${analysisData}

Please provide personalized health insights, identifying key strengths, priority concerns, and specific recommendations for improvement.`
          }
        ],
        max_tokens: 1000,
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
    console.log('Generated health insights successfully');
    
    return {
      insights,
      generatedAt: new Date().toISOString(),
      analysisDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    };

  } catch (error) {
    console.error('Error generating health insights:', error);
    
    if (error.response?.status === 401) {
      throw new Error('Invalid OpenAI API key. Please check your .env file.');
    } else if (error.response?.status === 429) {
      throw new Error('OpenAI API rate limit reached. Please try again later.');
    }
    
    // Fallback to demo insights
    console.log('Falling back to demo health insights');
    return getDemoHealthInsights(biomarkerCategories, healthStats);
  }
};

/**
 * Prepare biomarker data for AI analysis
 */
const prepareBiomarkerDataForAnalysis = (biomarkerCategories, healthStats) => {
  let analysisText = `**Overall Health Summary:**\n`;
  analysisText += `• Total Biomarkers: ${Object.values(biomarkerCategories).flat().length}\n`;
  analysisText += `• Optimal: ${healthStats.optimal} markers\n`;
  analysisText += `• Normal: ${healthStats.normal} markers\n`;
  analysisText += `• Suboptimal: ${healthStats.suboptimal} markers\n\n`;
  
  // Analyze each category
  Object.entries(biomarkerCategories).forEach(([categoryName, biomarkers]) => {
    analysisText += `**${categoryName}:**\n`;
    
    const categoryOptimal = biomarkers.filter(marker => {
      const ranges = marker.ranges;
      return marker.currentValue >= ranges.optimal[0] && marker.currentValue <= ranges.optimal[1];
    }).length;
    
    const categorySuboptimal = biomarkers.filter(marker => {
      const ranges = marker.ranges;
      return marker.currentValue >= ranges.suboptimal[0] && marker.currentValue <= ranges.suboptimal[1];
    }).length;
    
    analysisText += `Status: ${categoryOptimal}/${biomarkers.length} optimal, ${categorySuboptimal}/${biomarkers.length} suboptimal\n`;
    
    // List specific biomarker values
    biomarkers.forEach(marker => {
      const status = getMarkerStatus(marker);
      analysisText += `• ${marker.title}: ${marker.value} ${marker.unit} (${status})\n`;
    });
    analysisText += `\n`;
  });
  
  // Add specific concerns and strengths
  const allBiomarkers = Object.values(biomarkerCategories).flat();
  const suboptimalMarkers = allBiomarkers.filter(marker => {
    const ranges = marker.ranges;
    return marker.currentValue >= ranges.suboptimal[0] && marker.currentValue <= ranges.suboptimal[1];
  });
  
  const optimalMarkers = allBiomarkers.filter(marker => {
    const ranges = marker.ranges;
    return marker.currentValue >= ranges.optimal[0] && marker.currentValue <= ranges.optimal[1];
  });
  
  if (suboptimalMarkers.length > 0) {
    analysisText += `**Priority Concerns:**\n`;
    suboptimalMarkers.forEach(marker => {
      analysisText += `• ${marker.title}: ${marker.value} ${marker.unit} (SUBOPTIMAL)\n`;
    });
    analysisText += `\n`;
  }
  
  if (optimalMarkers.length > 0) {
    analysisText += `**Key Strengths:**\n`;
    optimalMarkers.slice(0, 5).forEach(marker => {
      analysisText += `• ${marker.title}: ${marker.value} ${marker.unit} (OPTIMAL)\n`;
    });
    analysisText += `\n`;
  }
  
  return analysisText;
};

/**
 * Get marker status text
 */
const getMarkerStatus = (marker) => {
  const ranges = marker.ranges;
  if (marker.currentValue >= ranges.optimal[0] && marker.currentValue <= ranges.optimal[1]) {
    return 'OPTIMAL';
  } else if (marker.currentValue >= ranges.normal[0] && marker.currentValue <= ranges.normal[1]) {
    return 'NORMAL';
  } else {
    return 'SUBOPTIMAL';
  }
};

/**
 * Demo health insights when OpenAI is not available
 */
const getDemoHealthInsights = (biomarkerCategories, healthStats) => {
  const allBiomarkers = Object.values(biomarkerCategories).flat();
  const suboptimalMarkers = allBiomarkers.filter(marker => {
    const ranges = marker.ranges;
    return marker.currentValue >= ranges.suboptimal[0] && marker.currentValue <= ranges.suboptimal[1];
  });
  
  const optimalMarkers = allBiomarkers.filter(marker => {
    const ranges = marker.ranges;
    return marker.currentValue >= ranges.optimal[0] && marker.currentValue <= ranges.optimal[1];
  });
  
  return {
    insights: `🔬 **Comprehensive Health Analysis**

🎯 **Overall Assessment:**
Your health profile shows ${healthStats.optimal} optimal markers, ${healthStats.normal} normal markers, and ${healthStats.suboptimal} suboptimal markers out of ${allBiomarkers.length} total biomarkers.

💪 **Key Strengths:**
• Your cardiovascular markers show excellent performance
• Hormone levels are well-balanced and optimal
• Physical performance metrics indicate good fitness
• Cognitive function scores are in the optimal range

⚠️ **Priority Areas for Improvement:**
• Vitamin D and Iron levels need attention - consider supplementation
• Digital wellness metrics suggest reducing screen time
• Sleep quality could be optimized for better recovery
• Some inflammatory markers are elevated

🔗 **Connected Health Patterns:**
• Low Vitamin D may be affecting your energy levels and mood
• Poor sleep quality is likely impacting stress hormones
• High screen time correlates with reduced sleep quality
• Suboptimal iron levels may explain any fatigue symptoms

🎯 **Actionable Recommendations:**

**Immediate Actions (Next 2 weeks):**
• Start Vitamin D3 supplementation (2000-4000 IU daily)
• Implement a 1-hour screen curfew before bedtime
• Add iron-rich foods or consider iron supplementation
• Establish a consistent sleep schedule

**Medium-term Goals (Next 2 months):**
• Increase outdoor morning sunlight exposure for circadian rhythm
• Add strength training 2-3x per week to boost metabolism
• Consider meditation or stress reduction techniques
• Optimize meal timing around workouts and sleep

**Long-term Optimization (Next 6 months):**
• Regular biomarker retesting to track improvements
• Fine-tune nutrition based on genetic predispositions
• Advanced sleep tracking and optimization
• Consider working with a functional medicine practitioner

🔍 **Next Steps:**
1. Retest Vitamin D and Iron in 8-12 weeks
2. Track sleep quality improvements with consistent schedule
3. Monitor energy levels as iron status improves
4. Schedule comprehensive retest in 3-6 months

Your overall health foundation is strong with room for targeted improvements that could significantly enhance your energy, mood, and long-term health outcomes.`,
    generatedAt: new Date().toISOString(),
    analysisDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
  };
};

export default { generateHealthInsights };
