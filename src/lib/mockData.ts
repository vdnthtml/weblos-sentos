import { VideoAnalysis } from '@/types';

// Mock video analysis data for testing
export const mockVideoAnalysis: VideoAnalysis['analysis'] = {
  totalScenes: 21,
  avgSceneDuration: 2.8,
  jargonDetections: 0,
  ramblingDetections: 1,
  clarityAnchors: 0,

  scenes: [
    {
      sceneNumber: 1,
      timestamp: '0:05 - 6.7s',
      duration: '6.7 seconds',
      type: 'Explanation/Concept Drop',
      transcript: '"India lost almost 45 trillion dollars which is twice the size of the US economy during British rule."',
      visuals: 'Talking Head with low-key lighting, paced dynamically.',
      audio: 'Dialogue Only, with a calm delivery and no music.',
      objectiveFlags: 'None',
      atmosphere: 'The video begins with a compelling statistic framed in calm narration. The Talking Head format centers attention on the speaker, encouraging trust while setting the tone for an informative exploration.',
    },
    {
      sceneNumber: 2,
      timestamp: '0:12 - 3.5s',
      duration: '3.5 seconds',
      type: 'Transition/Setup',
      transcript: '"But do you know what was the real wealth of India?"',
      visuals: 'Talking Head continues with subtle emphasis.',
      audio: 'Dialogue Only, slightly more engaging tone.',
      objectiveFlags: 'None',
      atmosphere: 'Creates curiosity and anticipation for the upcoming reveal.',
    },
    {
      sceneNumber: 3,
      timestamp: '0:16 - 4.2s',
      duration: '4.2 seconds',
      type: 'Key Concept',
      transcript: '"It was Bamboo - the real gold of India!"',
      visuals: 'Talking Head with emphasis, possibly hand gesture.',
      audio: 'Dialogue with emphasis on "Bamboo".',
      objectiveFlags: 'None',
      atmosphere: 'Reveals the central thesis with strong emphasis, making it memorable.',
    },
  ],
};

// Simulate API delay
export function simulateApiDelay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Generate mock processing progress
export function* mockProgressGenerator() {
  const delays = [2000, 3000, 4000, 3000, 5000, 4000, 3000, 2000];
  const progressSteps = [10, 25, 40, 55, 70, 85, 95, 100];

  for (let i = 0; i < progressSteps.length; i++) {
    yield {
      progress: progressSteps[i],
      delay: delays[i],
    };
  }
}








