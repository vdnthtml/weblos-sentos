'use client';

import { useState, useMemo } from 'react';
import { CheckCircle, AlertTriangle, Info, Clock, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { AnalyticalFlag } from '@/types/bedrock';

interface AnalyticalFlagsProps {
  flags: AnalyticalFlag[];
  onFlagClick?: (timestamp: number) => void;
  currentTime?: number;
  className?: string;
  compact?: boolean;
  showTimestamps?: boolean;
}

export function AnalyticalFlags({ 
  flags, 
  onFlagClick,
  currentTime = 0,
  className = '',
  compact = false,
  showTimestamps = true
}: AnalyticalFlagsProps) {
  const [selectedTypes, setSelectedTypes] = useState<Set<AnalyticalFlag['type']>>(
    new Set(['success', 'warning', 'info'] as AnalyticalFlag['type'][])
  );
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [sortBy, setSortBy] = useState<'timestamp' | 'type' | 'category'>('timestamp');

  // Get unique categories and types
  const { categories, types } = useMemo(() => {
    const categoriesSet = new Set<string>();
    const typesSet = new Set<AnalyticalFlag['type']>();
    
    flags.forEach(flag => {
      categoriesSet.add(flag.category);
      typesSet.add(flag.type);
    });
    
    return {
      categories: Array.from(categoriesSet).sort(),
      types: Array.from(typesSet)
    };
  }, [flags]);

  // Initialize selected categories if empty
  useMemo(() => {
    if (selectedCategories.size === 0 && categories.length > 0) {
      setSelectedCategories(new Set(categories));
    }
  }, [categories, selectedCategories.size]);

  // Filter and sort flags
  const filteredFlags = useMemo(() => {
    let filtered = flags.filter(flag => 
      selectedTypes.has(flag.type) && 
      (selectedCategories.size === 0 || selectedCategories.has(flag.category))
    );

    // Sort flags
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'timestamp':
          return a.timestamp - b.timestamp;
        case 'type':
          const typeOrder = { success: 0, info: 1, warning: 2 };
          return typeOrder[a.type] - typeOrder[b.type];
        case 'category':
          return a.category.localeCompare(b.category);
        default:
          return 0;
      }
    });

    return filtered;
  }, [flags, selectedTypes, selectedCategories, sortBy]);

  // Get flag icon and styling
  const getFlagIcon = (type: AnalyticalFlag['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'info':
        return <Info className="w-4 h-4 text-blue-600" />;
      default:
        return <Info className="w-4 h-4 text-gray-600" />;
    }
  };

  const getFlagStyling = (type: AnalyticalFlag['type'], isActive: boolean = false) => {
    const baseClasses = 'border rounded-lg transition-all cursor-pointer';
    
    if (isActive) {
      switch (type) {
        case 'success':
          return `${baseClasses} border-green-500 bg-green-50 shadow-md`;
        case 'warning':
          return `${baseClasses} border-amber-500 bg-amber-50 shadow-md`;
        case 'info':
          return `${baseClasses} border-blue-500 bg-blue-50 shadow-md`;
        default:
          return `${baseClasses} border-gray-500 bg-gray-50 shadow-md`;
      }
    }

    switch (type) {
      case 'success':
        return `${baseClasses} border-green-200 hover:border-green-300 hover:bg-green-25`;
      case 'warning':
        return `${baseClasses} border-amber-200 hover:border-amber-300 hover:bg-amber-25`;
      case 'info':
        return `${baseClasses} border-blue-200 hover:border-blue-300 hover:bg-blue-25`;
      default:
        return `${baseClasses} border-gray-200 hover:border-gray-300 hover:bg-gray-25`;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFlagClick = (flag: AnalyticalFlag) => {
    if (onFlagClick) {
      onFlagClick(flag.timestamp);
    }
  };

  const handleTypeToggle = (type: AnalyticalFlag['type']) => {
    const newSelected = new Set(selectedTypes);
    if (newSelected.has(type)) {
      newSelected.delete(type);
    } else {
      newSelected.add(type);
    }
    setSelectedTypes(newSelected);
  };

  const handleCategoryToggle = (category: string) => {
    const newSelected = new Set(selectedCategories);
    if (newSelected.has(category)) {
      newSelected.delete(category);
    } else {
      newSelected.add(category);
    }
    setSelectedCategories(newSelected);
  };

  const isNearCurrentTime = (timestamp: number, tolerance: number = 2) => {
    return Math.abs(timestamp - currentTime) <= tolerance;
  };

  if (flags.length === 0) {
    return (
      <div className={`p-4 text-center text-gray-500 ${className}`}>
        <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No analytical flags detected</p>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h3 className="font-medium text-gray-900">
            Analytical Flags ({filteredFlags.length})
          </h3>
        </div>
        
        {/* Filter Toggle */}
        <button
          onClick={() => setIsFilterExpanded(!isFilterExpanded)}
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 transition-colors"
        >
          <Filter className="w-4 h-4" />
          Filter
          {isFilterExpanded ? (
            <ChevronUp className="w-3 h-3" />
          ) : (
            <ChevronDown className="w-3 h-3" />
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {isFilterExpanded && (
        <div className="bg-gray-50 rounded-lg p-3 space-y-3">
          {/* Type Filters */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">
              Flag Types
            </label>
            <div className="flex flex-wrap gap-2">
              {types.map(type => (
                <button
                  key={type}
                  onClick={() => handleTypeToggle(type)}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                    selectedTypes.has(type)
                      ? 'bg-purple-100 text-purple-800 border border-purple-300'
                      : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {getFlagIcon(type)}
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filters */}
          {categories.length > 1 && (
            <div>
              <label className="text-xs font-medium text-gray-700 mb-2 block">
                Categories
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => handleCategoryToggle(category)}
                    className={`px-2 py-1 rounded text-xs transition-colors ${
                      selectedCategories.has(category)
                        ? 'bg-purple-100 text-purple-800 border border-purple-300'
                        : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sort Options */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs border border-gray-300 rounded px-2 py-1 bg-white"
            >
              <option value="timestamp">Timestamp</option>
              <option value="type">Flag Type</option>
              <option value="category">Category</option>
            </select>
          </div>
        </div>
      )}

      {/* Flags List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredFlags.map((flag, index) => {
          const isActive = isNearCurrentTime(flag.timestamp);
          
          return (
            <div
              key={`${flag.timestamp}-${flag.category}-${index}`}
              className={getFlagStyling(flag.type, isActive)}
              onClick={() => handleFlagClick(flag)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleFlagClick(flag);
                }
              }}
              aria-label={`${flag.type} flag: ${flag.title} at ${formatTime(flag.timestamp)}`}
            >
              <div className="p-3">
                <div className="flex items-start gap-3">
                  {/* Flag Icon */}
                  <div className="flex-shrink-0 mt-0.5">
                    {getFlagIcon(flag.type)}
                  </div>

                  {/* Flag Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          flag.type === 'success' 
                            ? 'bg-green-100 text-green-800'
                            : flag.type === 'warning'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {flag.category}
                        </span>
                        {isActive && (
                          <div className="flex items-center gap-1 text-purple-600">
                            <Clock className="w-3 h-3" />
                            <span className="text-xs">Active</span>
                          </div>
                        )}
                      </div>
                      
                      {showTimestamps && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFlagClick(flag);
                          }}
                          className={`text-xs font-mono px-2 py-0.5 rounded transition-colors ${
                            isActive
                              ? 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {formatTime(flag.timestamp)}
                        </button>
                      )}
                    </div>

                    <h4 className={`text-sm font-medium mb-1 ${
                      isActive ? 'text-purple-900' : 'text-gray-900'
                    }`}>
                      {flag.title}
                    </h4>

                    {!compact && (
                      <p className={`text-sm ${
                        isActive ? 'text-purple-700' : 'text-gray-600'
                      }`}>
                        {flag.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      {!compact && filteredFlags.length > 0 && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-800">
                  {filteredFlags.filter(f => f.type === 'success').length}
                </span>
              </div>
              <div className="text-xs text-gray-600">Success</div>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span className="text-sm font-medium text-amber-800">
                  {filteredFlags.filter(f => f.type === 'warning').length}
                </span>
              </div>
              <div className="text-xs text-gray-600">Warnings</div>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 mb-1">
                <Info className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  {filteredFlags.filter(f => f.type === 'info').length}
                </span>
              </div>
              <div className="text-xs text-gray-600">Info</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalyticalFlags;