import axios from 'axios';
import { Profile } from './profiler';

export interface Summary {
  KeyStatisticsAndInsights: string[];
  DataQualityObservations: string[];
  NotablePatternsOrTrends: string[];
  PracticalRecommendations: string[];
}

interface AnalysisResponse extends Summary {
  Questions: string[];
}

export async function analyzeData(
  profile: any,
): Promise<AnalysisResponse> {

  try {
    const response = await axios.post('/api/analyze', {
      profile
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || error.message || 'Failed to answer question');
  }
}

export async function answerQuestion(
  profile: Profile,
  question: string,
): Promise<string> {


  try {
    const response = await axios.post('/api/answer', {
      profile,
      question
    });
    return response.data.answer;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || error.message || 'Failed to answer question');
  }
}

