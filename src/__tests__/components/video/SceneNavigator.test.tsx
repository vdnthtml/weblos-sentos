import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SceneNavigator } from '@/components/video/SceneNavigator';
import { BedrockScene } from '@/types/bedrock';

// Mock data
const mockScenes: BedrockScene[] = [
  {
    sceneId: 1,
    title: 'Introduction',
    startTime: 0,
    endTime: 30,
    narrativeBeat: 'Opening scene with introduction',
    transcript: 'Welcome to our video analysis'
  },
  {
    sceneId: 2,
    title: 'Main Content',
    startTime: 30,
    endTime: 90,
    narrativeBeat: 'Main content discussion',
    transcript: 'Here we discuss the main topic'
  },
  {
    sceneId: 3,
    title: 'Conclusion',
    startTime: 90,
    endTime: 120,
    narrativeBeat: 'Wrapping up the discussion',
    transcript: 'In conclusion, we have covered'
  }
];

describe('SceneNavigator', () => {
  const mockOnSceneClick = jest.fn();

  beforeEach(() => {
    mockOnSceneClick.mockClear();
  });

  it('renders scene navigation with correct number of scenes', () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
      />
    );

    expect(screen.getByText('AI Scene Navigation (3)')).toBeInTheDocument();
    expect(screen.getByTestId('scene-1-title')).toBeInTheDocument();
    expect(screen.getByTestId('scene-2-title')).toBeInTheDocument();
    expect(screen.getByTestId('scene-3-title')).toBeInTheDocument();
  });

  it('displays scene titles and time ranges correctly', () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
      />
    );

    expect(screen.getByText('Introduction')).toBeInTheDocument();
    expect(screen.getByText('Main Content')).toBeInTheDocument();
    expect(screen.getByText('Conclusion')).toBeInTheDocument();
    
    expect(screen.getByText('0:00 - 0:30')).toBeInTheDocument();
    expect(screen.getByText('0:30 - 1:30')).toBeInTheDocument();
    expect(screen.getByText('1:30 - 2:00')).toBeInTheDocument();
  });

  it('highlights active scene based on current time', () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={45} // Should be in scene 2
        onSceneClick={mockOnSceneClick}
      />
    );

    // Check for active scene styling
    const activeSceneElement = document.getElementById('scene-nav-2');
    expect(activeSceneElement).toHaveClass('border-purple-500');
    
    // Check for "Playing" indicator
    expect(screen.getByText('Playing')).toBeInTheDocument();
  });

  it('calls onSceneClick when scene is clicked', () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
      />
    );

    // Click on the clickable div inside the scene container
    const scene2Element = document.getElementById('scene-nav-2');
    const clickableDiv = scene2Element?.querySelector('[role="button"]');
    fireEvent.click(clickableDiv!);

    expect(mockOnSceneClick).toHaveBeenCalledWith(30); // startTime of scene 2
  });

  it('calls onSceneClick when play button is clicked', () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
      />
    );

    const firstPlayButton = screen.getByTestId('scene-1-play-button');
    fireEvent.click(firstPlayButton);

    expect(mockOnSceneClick).toHaveBeenCalledWith(0); // startTime of scene 1
  });

  it('expands and collapses scene details', async () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
      />
    );

    // Initially, detailed content should not be visible
    expect(screen.queryByText('Narrative Beat')).not.toBeInTheDocument();

    // Click expand button
    const expandButton = screen.getByTestId('scene-1-expand-button');
    fireEvent.click(expandButton);

    // Wait for content to appear
    await waitFor(() => {
      expect(screen.getByText('Narrative Beat')).toBeInTheDocument();
      // Use getAllByText to handle multiple instances
      const narrativeTexts = screen.getAllByText('Opening scene with introduction');
      expect(narrativeTexts.length).toBeGreaterThan(0);
    });
  });

  it('shows progress bar for active scene', () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={15} // 50% through first scene (0-30s)
        onSceneClick={mockOnSceneClick}
      />
    );

    // Should show progress bar for active scene
    const progressBar = document.querySelector('.bg-purple-600.h-1');
    expect(progressBar).toBeInTheDocument();
    expect(progressBar).toHaveStyle('width: 50%');
  });

  it('renders empty state when no scenes provided', () => {
    render(
      <SceneNavigator
        scenes={[]}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
      />
    );

    expect(screen.getByText('No AI scenes detected')).toBeInTheDocument();
  });

  it('renders in compact mode', () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
        compact={true}
      />
    );

    // In compact mode, narrative beats should not be visible
    expect(screen.queryByText('Opening scene with introduction')).not.toBeInTheDocument();
    
    // But scene titles should still be visible
    expect(screen.getByText('Introduction')).toBeInTheDocument();
  });

  it('formats time correctly', () => {
    const longScenes: BedrockScene[] = [
      {
        sceneId: 1,
        title: 'Long Scene',
        startTime: 125, // 2:05
        endTime: 185,   // 3:05
        narrativeBeat: 'A longer scene',
        transcript: 'This is a longer scene'
      }
    ];

    render(
      <SceneNavigator
        scenes={longScenes}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
      />
    );

    expect(screen.getByText('2:05 - 3:05')).toBeInTheDocument();
  });

  it('shows scene summary with total duration', () => {
    render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={0}
        onSceneClick={mockOnSceneClick}
      />
    );

    expect(screen.getByText('Total: 3 scenes')).toBeInTheDocument();
    expect(screen.getByText('Duration: 2:00')).toBeInTheDocument();
  });

  it('updates active scene when currentTime changes', () => {
    const { rerender } = render(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={15} // Scene 1
        onSceneClick={mockOnSceneClick}
      />
    );

    // Initially scene 1 should be active
    expect(document.getElementById('scene-nav-1')).toHaveClass('border-purple-500');

    // Change to scene 2 time
    rerender(
      <SceneNavigator
        scenes={mockScenes}
        currentTime={45} // Scene 2
        onSceneClick={mockOnSceneClick}
      />
    );

    // Now scene 2 should be active
    expect(document.getElementById('scene-nav-2')).toHaveClass('border-purple-500');
  });
});