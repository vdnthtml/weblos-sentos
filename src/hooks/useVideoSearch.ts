import { useState, useMemo } from 'react';
import { VideoAnalysis, ProcessingStatus } from '@/types/video';

export interface VideoSearchOptions {
  searchQuery?: string;
  statusFilter?: 'all' | ProcessingStatus;
  dateFilter?: 'all' | 'today' | 'week' | 'month' | 'year';
  sortBy?: 'date' | 'title' | 'status' | 'duration';
  sortOrder?: 'asc' | 'desc';
}

export function useVideoSearch(videos: VideoAnalysis[], options: VideoSearchOptions = {}) {
  const {
    searchQuery = '',
    statusFilter = 'all',
    dateFilter = 'all',
    sortBy = 'date',
    sortOrder = 'desc',
  } = options;

  const filteredVideos = useMemo(() => {
    let filtered = [...videos];

    // Apply search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(video =>
        video.title.toLowerCase().includes(query) ||
        video.id.toLowerCase().includes(query) ||
        video.platform.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(video => video.status === statusFilter);
    }

    // Apply date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const filterDate = new Date();

      switch (dateFilter) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case 'year':
          filterDate.setFullYear(now.getFullYear() - 1);
          break;
      }

      filtered = filtered.filter(video => video.createdAt >= filterDate);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'duration':
          const aDuration = a.analysis?.avgSceneDuration || 0;
          const bDuration = b.analysis?.avgSceneDuration || 0;
          comparison = aDuration - bDuration;
          break;
        case 'date':
        default:
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [videos, searchQuery, statusFilter, dateFilter, sortBy, sortOrder]);

  return {
    filteredVideos,
    totalCount: videos.length,
    filteredCount: filteredVideos.length,
  };
}

export function useVideoSearchState(initialOptions: VideoSearchOptions = {}) {
  const [searchOptions, setSearchOptions] = useState<VideoSearchOptions>({
    searchQuery: '',
    statusFilter: 'all',
    dateFilter: 'all',
    sortBy: 'date',
    sortOrder: 'desc',
    ...initialOptions,
  });

  const updateSearchOptions = (updates: Partial<VideoSearchOptions>) => {
    setSearchOptions(prev => ({ ...prev, ...updates }));
  };

  const clearSearch = () => {
    setSearchOptions({
      searchQuery: '',
      statusFilter: 'all',
      dateFilter: 'all',
      sortBy: 'date',
      sortOrder: 'desc',
    });
  };

  const hasActiveFilters = 
    searchOptions.searchQuery?.trim() !== '' ||
    searchOptions.statusFilter !== 'all' ||
    searchOptions.dateFilter !== 'all' ||
    searchOptions.sortBy !== 'date' ||
    searchOptions.sortOrder !== 'desc';

  return {
    searchOptions,
    updateSearchOptions,
    clearSearch,
    hasActiveFilters,
  };
}