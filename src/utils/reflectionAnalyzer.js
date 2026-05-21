import { pipeline } from '@xenova/transformers';

let classifier = null;
let isInitializing = false;

const focusLabels = ['focused and productive', 'distracted and restless', 'tired and fatigued', 'calm and meditative', 'energized and awake'];

export const initializeClassifier = async () => {
  if (classifier) return classifier;
  if (isInitializing) return null;

  isInitializing = true;
  try {
    classifier = await pipeline('zero-shot-classification', 'Xenova/mobilebert-uncased');
    return classifier;
  } catch (e) {
    console.error('Failed to load classifier:', e);
    isInitializing = false;
    return null;
  }
};

export const analyzeReflection = async (reflectionText) => {
  if (!reflectionText || reflectionText.trim().length === 0) {
    return { category: 'neutral', confidence: 0 };
  }

  try {
    const clf = await initializeClassifier();
    if (!clf) return { category: 'unknown', confidence: 0 };

    const result = await clf(reflectionText, focusLabels, { multi_label: false });
    
    return {
      category: result.labels[0],
      confidence: result.scores[0],
      scores: Object.fromEntries(result.labels.map((label, i) => [label, result.scores[i]]))
    };
  } catch (e) {
    console.error('Reflection analysis failed:', e);
    return { category: 'unknown', confidence: 0 };
  }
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
    const cat = refl.analysis?.category || 'unknown';
    categoryCount[cat] = (categoryCount[cat] || 0) + 1;
  });

  const dominantMood = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0][0];
  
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
    ...moodInsights[dominantMood]
  };
};
