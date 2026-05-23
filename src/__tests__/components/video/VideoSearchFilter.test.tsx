import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import VideoSearchFilter from '@/components/video/VideoSearchFilter';
import { VideoAnalysis } from '@/types/video';

// Mock video data
const mockVideos: VideoAnalysis[] = [
  {
    id: 'video-1',
    url: 'https://youtube.com/watch?v=1',
    platform: 'youtube',
    title: 'Test Video One',
    status: 'completed',
    progress: 100,
    createdAt: new Date('2024-01-01'),
    analysis: {
      totalScenes: 5,
      avgSceneDuration: 30,
      jargonDetections: 0,
      ramblingDetections: 0,
      clarityAnchors: 0,
      scenes: [],
    },
  },
  {
    id: 'video-2',
    url: 'https://instagram.com/p/test',
    platform: 'instagram',
    title: 'Instagram Video',
    status: 'analyzing',
    progress: 50,
    createdAt: new Date('2024-01-02'),
  },
  {
    id: 'video-3',
    url: '',
    platform: 'upload',
    title: 'Uploaded File',
    status: 'failed',
    progress: 0,
    createdAt: new Date('2024-01-03'),
    errorMessage: 'Processing failed',
  },
];

describe('VideoSearchFilter', () => {
  const mockOnFilteredVideosChange = jest.fn();
  const mockOnFiltersChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders search input and filter controls', () => {
    render(
      <VideoSearchFilter
        videos={mockVideos}
        onFilteredVideosChange={mockOnFilteredVideosChange}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    expect(screen.getByPlaceholderText(/search videos/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date range/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/sort by/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/order/i)).toBeInTheDocument();
  });

  it('filters videos by search query', async () => {
    render(
      <VideoSearchFilter
        videos={mockVideos}
        onFilteredVideosChange={mockOnFilteredVideosChange}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const searchInput = screen.getByPlaceholderText(/search videos/i);
    fireEvent.change(searchInput, { target: { value: 'Instagram' } });

    await waitFor(() => {
      expect(mockOnFilteredVideosChange).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ title: 'Instagram Video' })
        ])
      );
    });
  });

  it('filters videos by status', async () => {
    render(
      <VideoSearchFilter
        videos={mockVideos}
        onFilteredVideosChange={mockOnFilteredVideosChange}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const statusSelect = screen.getByLabelText(/status/i);
    fireEvent.change(statusSelect, { target: { value: 'completed' } });

    await waitFor(() => {
      expect(mockOnFilteredVideosChange).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ status: 'completed' })
        ])
      );
    });
  });

  it('sorts videos by title', async () => {
    render(
      <VideoSearchFilter
        videos={mockVideos}
        onFilteredVideosChange={mockOnFilteredVideosChange}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const sortSelect = screen.getByLabelText(/sort by/i);
    fireEvent.change(sortSelect, { target: { value: 'title' } });

    await waitFor(() => {
      const lastCall = mockOnFilteredVideosChange.mock.calls[mockOnFilteredVideosChange.mock.calls.length - 1];
      const sortedVideos = lastCall[0];
      expect(sortedVideos[0].title).toBe('Uploaded File'); // Alphabetically last in descending order
    });
  });

  it('displays active filters', async () => {
    render(
      <VideoSearchFilter
        videos={mockVideos}
        onFilteredVideosChange={mockOnFilteredVideosChange}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const searchInput = screen.getByPlaceholderText(/search videos/i);
    fireEvent.change(searchInput, { target: { value: 'test' } });

    await waitFor(() => {
      expect(screen.getByText(/active filters/i)).toBeInTheDocument();
      expect(screen.getByText(/search: "test"/i)).toBeInTheDocument();
    });
  });

  it('clears all filters when clear button is clicked', async () => {
    render(
      <VideoSearchFilter
        videos={mockVideos}
        onFilteredVideosChange={mockOnFilteredVideosChange}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    // Set some filters
    const searchInput = screen.getByPlaceholderText(/search videos/i);
    fireEvent.change(searchInput, { target: { value: 'test' } });

    const statusSelect = screen.getByLabelText(/status/i);
    fireEvent.change(statusSelect, { target: { value: 'completed' } });

    await waitFor(() => {
      expect(screen.getByText(/clear filters/i)).toBeInTheDocument();
    });

    // Clear filters
    const clearButton = screen.getByText(/clear filters/i);
    fireEvent.click(clearButton);

    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          searchQuery: '',
          statusFilter: 'all',
          dateFilter: 'all',
          sortBy: 'date',
          sortOrder: 'desc',
        })
      );
    });
  });

  it('shows correct video count', () => {
    render(
      <VideoSearchFilter
        videos={mockVideos}
        onFilteredVideosChange={mockOnFilteredVideosChange}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    expect(screen.getByText(/3 of 3 videos/i)).toBeInTheDocument();
  });

  it('filters by date range', async () => {
    const recentVideos = [
      {
        ...mockVideos[0],
        createdAt: new Date(), // Today
      },
      {
        ...mockVideos[1],
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
      },
    ];

    render(
      <VideoSearchFilter
        videos={recentVideos}
        onFilteredVideosChange={mockOnFilteredVideosChange}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const dateSelect = screen.getByLabelText(/date range/i);
    fireEvent.change(dateSelect, { target: { value: 'week' } });

    await waitFor(() => {
      const lastCall = mockOnFilteredVideosChange.mock.calls[mockOnFilteredVideosChange.mock.calls.length - 1];
      const filteredVideos = lastCall[0];
      expect(filteredVideos).toHaveLength(1); // Only the recent video should remain
    });
  });
});