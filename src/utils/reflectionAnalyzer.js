// Lightweight reflection analysis without external model dependencies
const focusLabels = ['focused and productive', 'distracted and restless', 'tired and fatigued', 'calm and meditative', 'energized and awake'];

const keywordMaps = {
  'focused and productive': ['focus', 'productive', 'accomplish', 'clear', 'engage', 'flow', 'deep', 'work', 'concentrate', 'attention'],
  'energized and awake': ['energiz', 'awake', 'alert', 'active', 'power', 'intense', 'strong', 'vibrant'],
  'calm and meditative': ['calm', 'meditat', 'peace', 'zen', 'relax', 'seren', 'quiet', 'still', 'tranquil'],
  'tired and fatigued': ['tired', 'fatigued', 'exhaust', 'drain', 'sleep', 'worn', 'weary'],
  'distracted and restless': ['distract', 'restless', 'unfocus', 'scatter', 'jumpy', 'antsy', 'fidget']
};

export const analyzeReflection = async (reflectionText) => {
  if (!reflectionText || reflectionText.trim().length === 0) {
    return { category: 'calm and meditative', confidence: 0.5 };
  }

  const lowerText = reflectionText.toLowerCase();
  const scores = {};

  for (const [category, keywords] of Object.entries(keywordMaps)) {
    const matchCount = keywords.filter(kw => lowerText.includes(kw)).length;
    scores[category] = matchCount > 0 ? matchCount / keywords.length : 0;
  }

  const topCategory = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];

  // If no strong match found, default to 'focused and productive'
  const category = topCategory && topCategory[1] > 0 ? topCategory[0] : 'focused and productive';
  const confidence = topCategory ? topCategory[1] : 0.5;

  return {
    category,
    confidence,
    scores
  };
};

export const categorizeReflectionBatch = async (reflections) => {
  if (!Array.isArray(reflections) || reflections.length === 0) {
    return [];
  }

  const analyzed = await Promise.all(
    reflections.map(async (refl) => ({
      ...refl,
      analysis: await analyzeReflection(refl.label || '')
    }))
  );

  return analyzed;
};

export const getReflectionInsights = (recentReflections) => {
  if (!recentReflections || recentReflections.length === 0) {
    return {
      dominantMood: 'No data',
      insight: 'Start logging reflections to get personalized insights.',
      recommendation: 'Try a short session and reflect on how you felt.'
    };
  }

  const categoryCount = {};
  recentReflections.forEach(refl => {
    const cat = refl.analysis?.category || 'focused and productive';
    categoryCount[cat] = (categoryCount[cat] || 0) + 1;
  });

  const dominantMood = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'focused and productive';

  const moodInsights = {
    'focused and productive': {
      insight: 'You\'re in your flow! Protect these high-focus sessions.',
      recommendation: 'Extend your next session when you sense this energy.'
    },
    'distracted and restless': {
      insight: 'You\'re struggling to concentrate. This is valuable data.',
      recommendation: 'Try a shorter session or switch to Break mode before diving deep.'
    },
    'tired and fatigued': {
      insight: 'Energy is low. Rest is part of the rhythm.',
      recommendation: 'Consider Meditate or Detox mode to recharge.'
    },
    'calm and meditative': {
      insight: 'You\'ve found your calm. Great foundation for focus.',
      recommendation: 'Use this state to transition into deep work.'
    },
    'energized and awake': {
      insight: 'Peak energy detected! This is your power window.',
      recommendation: 'Schedule your hardest work during these times.'
    }
  };

  return {
    dominantMood,
    ...(moodInsights[dominantMood] || moodInsights['focused and productive'])
  };
};
