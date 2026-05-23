'use client';

import React, { useState, useMemo } from 'react';
import { VideoAnalysis, ProcessingStatus } from '@/types/video';

export interface SearchFilters {
  searchQuery: string;
  statusFilter: 'all' | ProcessingStatus;
  dateFilter: 'all' | 'today' | 'week' | 'month' | 'year';
  sortBy: 'date' | 'title' | 'status' | 'duration';
  sortOrder: 'asc' | 'desc';
}

interface VideoSearchFilterProps {
  videos: VideoAnalysis[];
  onFilteredVideosChange: (filteredVideos: VideoAnalysis[]) => void;
  onFiltersChange?: (filters: SearchFilters) => void;
}

export default function VideoSearchFilter({
  videos,
  onFilteredVideosChange,
  onFiltersChange,
}: VideoSearchFilterProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    searchQuery: '',
    statusFilter: 'all',
    dateFilter: 'all',
    sortBy: 'date',
    sortOrder: 'desc',
  });

  // Filter and sort videos based on current filters
  const filteredVideos = useMemo(() => {
    let filtered = [...videos];

    // Apply search query filter
    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(video =>
        video.title.toLowerCase().includes(query) ||
        video.id.toLowerCase().includes(query) ||
        video.platform.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (filters.statusFilter !== 'all') {
      filtered = filtered.filter(video => video.status === filters.statusFilter);
    }

    // Apply date filter
    if (filters.dateFilter !== 'all') {
      const now = new Date();
      const filterDate = new Date();

      switch (filters.dateFilter) {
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

      switch (filters.sortBy) {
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
          const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
          const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
          comparison = aTime - bTime;
          break;
      }

      return filters.sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [videos, filters]);

  // Update filtered videos when they change
  React.useEffect(() => {
    onFilteredVideosChange(filteredVideos);
  }, [filteredVideos, onFilteredVideosChange]);

  // Update filters and notify parent
  const updateFilters = (newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    onFiltersChange?.(updatedFilters);
  };

  // Clear all filters
  const clearFilters = () => {
    const defaultFilters: SearchFilters = {
      searchQuery: '',
      statusFilter: 'all',
      dateFilter: 'all',
      sortBy: 'date',
      sortOrder: 'desc',
    };
    setFilters(defaultFilters);
    onFiltersChange?.(defaultFilters);
  };

  const hasActiveFilters = 
    filters.searchQuery.trim() !== '' ||
    filters.statusFilter !== 'all' ||
    filters.dateFilter !== 'all' ||
    filters.sortBy !== 'date' ||
    filters.sortOrder !== 'desc';

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
      {/* Search Input */}
      <div className="mb-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search videos by title, ID, or platform..."
            value={filters.searchQuery}
            onChange={(e) => updateFilters({ searchQuery: e.target.value })}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
          />
          {filters.searchQuery && (
            <button
              onClick={() => updateFilters({ searchQuery: '' })}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filters.statusFilter}
              onChange={(e) => updateFilters({ statusFilter: e.target.value as SearchFilters['statusFilter'] })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="analyzing">Processing</option>
              <option value="failed">Failed</option>
              <option value="idle">Idle</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date Range
            </label>
            <select
              value={filters.dateFilter}
              onChange={(e) => updateFilters({ dateFilter: e.target.value as SearchFilters['dateFilter'] })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Past Week</option>
              <option value="month">Past Month</option>
              <option value="year">Past Year</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sort By
            </label>
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilters({ sortBy: e.target.value as SearchFilters['sortBy'] })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="date">Upload Date</option>
              <option value="title">Title</option>
              <option value="status">Status</option>
              <option value="duration">Duration</option>
            </select>
          </div>

          {/* Sort Order */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Order
            </label>
            <select
              value={filters.sortOrder}
              onChange={(e) => updateFilters({ sortOrder: e.target.value as SearchFilters['sortOrder'] })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        {/* Results Count and Clear Filters */}
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-600">
            {filteredVideos.length} of {videos.length} videos
          </div>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Active filters:</span>
            
            {filters.searchQuery && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Search: &quot;{filters.searchQuery}&quot;
                <button
                  onClick={() => updateFilters({ searchQuery: '' })}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters.statusFilter !== 'all' && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Status: {filters.statusFilter}
                <button
                  onClick={() => updateFilters({ statusFilter: 'all' })}
                  className="ml-1 text-green-600 hover:text-green-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters.dateFilter !== 'all' && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Date: {filters.dateFilter}
                <button
                  onClick={() => updateFilters({ dateFilter: 'all' })}
                  className="ml-1 text-purple-600 hover:text-purple-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {(filters.sortBy !== 'date' || filters.sortOrder !== 'desc') && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                Sort: {filters.sortBy} ({filters.sortOrder})
                <button
                  onClick={() => updateFilters({ sortBy: 'date', sortOrder: 'desc' })}
                  className="ml-1 text-yellow-600 hover:text-yellow-800"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}