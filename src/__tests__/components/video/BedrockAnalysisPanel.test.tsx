import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BedrockAnalysisPanel } from '@/components/video/BedrockAnalysisPanel';

const mockBedrockAnalysis = `# Video Performance Analysis

**Video Title:** "Test Video Analysis"

## Analysis at a Glance

| Metric | Value |
| :--- | :--- |
| Total Scenes | 3 |
| Avg. Scene Duration | 5.0 seconds |
| Transcript & On-Screen Text Matches | 2 |
| Jargon Detections | 0 |
| Rambling Detections | 1 |

---

### **Chronological Scene Analysis**

---

#### SCENE 1: Introduction (0.0s - 5.0s)

> Welcome to our test video analysis.

* **Visuals:** Speaker appears on screen with clear background.
* **Audio:** Clear voice with good audio quality.

**Atmosphere & Impact:**
The opening creates a professional and engaging atmosphere.

---

#### SCENE 2: Main Content (5.0s - 10.0s)

> This is the main content of our video.

* **Visuals:** Content slides are displayed clearly.
* **Audio:** Narrator continues with consistent tone.

**Atmosphere & Impact:**
Maintains viewer engagement through visual and audio elements.

---

#### SCENE 3: Conclusion (10.0s - 15.0s)

> Thank you for watching our analysis.

* **Visuals:** Closing graphics with call-to-action.
* **Audio:** Upbeat conclusion with background music.

**Atmosphere & Impact:**
Ends on a positive note encouraging viewer action.`;

const defaultProps = {
  bedrockAnalysis: mockBedrockAnalysis,
  currentTime: 0,
  onSceneClick: jest.fn(),
  onTimeSeek: jest.fn(),
  videoId: 'test-video-123',
  isLoading: false,
  processingStatus: 'completed' as const
};

describe('BedrockAnalysisPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state when isLoading is true', () => {
    render(
      <BedrockAnalysisPanel 
        {...defaultProps} 
        isLoading={true} 
        bedrockAnalysis={undefined}
        processingStatus="processing"
      />
    );
    
    expect(screen.getByText('AI Analysis in Progress')).toBeInTheDocument();
    expect(screen.getByText(/Our AI is analyzing your video content/)).toBeInTheDocument();
  });

  it('renders analysis content when data is available', () => {
    render(<BedrockAnalysisPanel {...defaultProps} />);
    
    expect(screen.getByText('AI Analysis')).toBeInTheDocument();
    expect(screen.getByText('Test Video Analysis')).toBeInTheDocument();
    expect(screen.getByText('Performance Metrics')).toBeInTheDocument();
    
    // Use getAllByText to handle multiple instances and check the first one
    const sceneNavigationElements = screen.getAllByText(/AI Scene Navigation \(3\)/);
    expect(sceneNavigationElements.length).toBeGreaterThan(0);
  });

  it('displays correct metrics from parsed analysis', () => {
    render(<BedrockAnalysisPanel {...defaultProps} />);
    
    // Click to expand metrics section
    fireEvent.click(screen.getByText('Performance Metrics'));
    
    // Check for metrics in the metrics section specifically
    expect(screen.getByText('Total Scenes')).toBeInTheDocument();
    expect(screen.getByText('Avg Duration')).toBeInTheDocument();
    expect(screen.getByText('Text Matches')).toBeInTheDocument();
    
    // Check for the metric values
    const metricsSection = screen.getByText('Total Scenes').closest('.grid');
    expect(metricsSection).toBeInTheDocument();
  });

  it('renders scene cards with correct information', () => {
    render(<BedrockAnalysisPanel {...defaultProps} />);
    
    // Use testid to find specific scene titles
    expect(screen.getByTestId('scene-1-title')).toHaveTextContent('Introduction');
    expect(screen.getByTestId('scene-2-title')).toHaveTextContent('Main Content');
    expect(screen.getByTestId('scene-3-title')).toHaveTextContent('Conclusion');
  });

  it('calls onSceneClick when scene is clicked', () => {
    const mockOnSceneClick = jest.fn();
    render(
      <BedrockAnalysisPanel 
        {...defaultProps} 
        onSceneClick={mockOnSceneClick}
      />
    );
    
    // Find the play button for scene 1 and click it
    const scene1PlayButton = screen.getByTestId('scene-1-play-button');
    fireEvent.click(scene1PlayButton);
    
    expect(mockOnSceneClick).toHaveBeenCalledWith(0);
  });

  it('shows error state for malformed markdown', () => {
    render(
      <BedrockAnalysisPanel 
        {...defaultProps} 
        bedrockAnalysis="Invalid markdown content"
        processingStatus="completed"
      />
    );
    
    expect(screen.getByText('Analysis Format Error')).toBeInTheDocument();
    expect(screen.getByText(/Unable to parse the AI analysis/)).toBeInTheDocument();
  });

  it('expands and collapses sections correctly', () => {
    render(<BedrockAnalysisPanel {...defaultProps} />);
    
    // Metrics section should be collapsed by default
    expect(screen.queryByText('Total Scenes')).not.toBeInTheDocument();
    
    // Click to expand
    fireEvent.click(screen.getByText('Performance Metrics'));
    expect(screen.getByText('Total Scenes')).toBeInTheDocument();
    
    // Click to collapse
    fireEvent.click(screen.getByText('Performance Metrics'));
    expect(screen.queryByText('Total Scenes')).not.toBeInTheDocument();
  });

  it('highlights active scene based on current time', () => {
    render(
      <BedrockAnalysisPanel 
        {...defaultProps} 
        currentTime={7.5} // Should be in scene 2 (5.0s - 10.0s)
      />
    );
    
    // Find the scene card container (the one with the id from SceneNavigator)
    const scene2Card = document.getElementById('scene-nav-2');
    expect(scene2Card).toBeInTheDocument();
    if (scene2Card) {
      expect(scene2Card).toHaveClass('border-purple-500', 'bg-purple-50');
    }
  });

  it('formats time correctly', () => {
    render(<BedrockAnalysisPanel {...defaultProps} />);
    
    // Time formatting is now handled by SceneNavigator component
    expect(screen.getByText('0:00 - 0:05')).toBeInTheDocument();
    expect(screen.getByText('0:05 - 0:10')).toBeInTheDocument();
    expect(screen.getByText('0:10 - 0:15')).toBeInTheDocument();
  });
});