import { renderHook, act } from '@testing-library/react';
import { useVideoSearch, useVideoSearchState } from '@/hooks/useVideoSearch';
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

describe('useVideoSearch', () => {
  it('returns all videos when no filters applied', () => {
    const { result } = renderHook(() => useVideoSearch(mockVideos));

    expect(result.current.filteredVideos).toHaveLength(3);
    expect(result.current.totalCount).toBe(3);
    expect(result.current.filteredCount).toBe(3);
  });

  it('filters videos by search query', () => {
    const { result } = renderHook(() => 
      useVideoSearch(mockVideos, { searchQuery: 'Instagram' })
    );

    expect(result.current.filteredVideos).toHaveLength(1);
    expect(result.current.filteredVideos[0].title).toBe('Instagram Video');
  });

  it('filters videos by status', () => {
    const { result } = renderHook(() => 
      useVideoSearch(mockVideos, { statusFilter: 'completed' })
    );

    expect(result.current.filteredVideos).toHaveLength(1);
    expect(result.current.filteredVideos[0].status).toBe('completed');
  });

  it('sorts videos by title ascending', () => {
    const { result } = renderHook(() => 
      useVideoSearch(mockVideos, { sortBy: 'title', sortOrder: 'asc' })
    );

    const titles = result.current.filteredVideos.map(v => v.title);
    expect(titles).toEqual(['Instagram Video', 'Test Video One', 'Uploaded File']);
  });

  it('sorts videos by date descending (default)', () => {
    const { result } = renderHook(() => 
      useVideoSearch(mockVideos, { sortBy: 'date', sortOrder: 'desc' })
    );

    const dates = result.current.filteredVideos.map(v => v.createdAt.getTime());
    expect(dates[0]).toBeGreaterThan(dates[1]);
    expect(dates[1]).toBeGreaterThan(dates[2]);
  });

  it('filters by date range', () => {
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

    const { result } = renderHook(() => 
      useVideoSearch(recentVideos, { dateFilter: 'week' })
    );

    expect(result.current.filteredVideos).toHaveLength(1);
  });

  it('combines multiple filters', () => {
    const { result } = renderHook(() => 
      useVideoSearch(mockVideos, { 
        searchQuery: 'video',
        statusFilter: 'completed',
        sortBy: 'title'
      })
    );

    expect(result.current.filteredVideos).toHaveLength(1);
    expect(result.current.filteredVideos[0].title).toBe('Test Video One');
    expect(result.current.filteredVideos[0].status).toBe('completed');
  });

  it('handles case-insensitive search', () => {
    const { result } = renderHook(() => 
      useVideoSearch(mockVideos, { searchQuery: 'INSTAGRAM' })
    );

    expect(result.current.filteredVideos).toHaveLength(1);
    expect(result.current.filteredVideos[0].title).toBe('Instagram Video');
  });

  it('searches by platform', () => {
    const { result } = renderHook(() => 
      useVideoSearch(mockVideos, { searchQuery: 'youtube' })
    );

    expect(result.current.filteredVideos).toHaveLength(1);
    expect(result.current.filteredVideos[0].platform).toBe('youtube');
  });

  it('searches by video ID', () => {
    const { result } = renderHook(() => 
      useVideoSearch(mockVideos, { searchQuery: 'video-2' })
    );

    expect(result.current.filteredVideos).toHaveLength(1);
    expect(result.current.filteredVideos[0].id).toBe('video-2');
  });
});

describe('useVideoSearchState', () => {
  it('initializes with default options', () => {
    const { result } = renderHook(() => useVideoSearchState());

    expect(result.current.searchOptions).toEqual({
      searchQuery: '',
      statusFilter: 'all',
      dateFilter: 'all',
      sortBy: 'date',
      sortOrder: 'desc',
    });
    expect(result.current.hasActiveFilters).toBe(false);
  });

  it('initializes with custom options', () => {
    const { result } = renderHook(() => 
      useVideoSearchState({ searchQuery: 'test', statusFilter: 'completed' })
    );

    expect(result.current.searchOptions.searchQuery).toBe('test');
    expect(result.current.searchOptions.statusFilter).toBe('completed');
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it('updates search options', () => {
    const { result } = renderHook(() => useVideoSearchState());

    act(() => {
      result.current.updateSearchOptions({ searchQuery: 'new search' });
    });

    expect(result.current.searchOptions.searchQuery).toBe('new search');
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it('clears search options', () => {
    const { result } = renderHook(() => 
      useVideoSearchState({ searchQuery: 'test', statusFilter: 'completed' })
    );

    expect(result.current.hasActiveFilters).toBe(true);

    act(() => {
      result.current.clearSearch();
    });

    expect(result.current.searchOptions).toEqual({
      searchQuery: '',
      statusFilter: 'all',
      dateFilter: 'all',
      sortBy: 'date',
      sortOrder: 'desc',
    });
    expect(result.current.hasActiveFilters).toBe(false);
  });

  it('detects active filters correctly', () => {
    const { result } = renderHook(() => useVideoSearchState());

    expect(result.current.hasActiveFilters).toBe(false);

    act(() => {
      result.current.updateSearchOptions({ searchQuery: 'test' });
    });

    expect(result.current.hasActiveFilters).toBe(true);

    act(() => {
      result.current.updateSearchOptions({ searchQuery: '', statusFilter: 'completed' });
    });

    expect(result.current.hasActiveFilters).toBe(true);

    act(() => {
      result.current.updateSearchOptions({ statusFilter: 'all', sortBy: 'title' });
    });

    expect(result.current.hasActiveFilters).toBe(true);
  });
});