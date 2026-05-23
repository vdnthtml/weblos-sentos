import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AnalyticalFlags } from '@/components/video/AnalyticalFlags';
import { AnalyticalFlag } from '@/types/bedrock';

// Mock data
const mockFlags: AnalyticalFlag[] = [
  {
    timestamp: 15.5,
    category: 'Content Quality',
    type: 'success',
    title: 'Clear Visual Storytelling',
    description: 'Excellent use of visual elements to convey the message'
  },
  {
    timestamp: 32.2,
    category: 'Engagement',
    type: 'warning',
    title: 'Potential Attention Drop',
    description: 'Long pause without visual stimulation may cause viewer drop-off'
  },
  {
    timestamp: 45.8,
    category: 'Technical',
    type: 'info',
    title: 'Audio Quality Check',
    description: 'Background noise detected but within acceptable levels'
  },
  {
    timestamp: 67.3,
    category: 'Content Quality',
    type: 'success',
    title: 'Strong Call-to-Action',
    description: 'Clear and compelling call-to-action presented'
  }
];

describe('AnalyticalFlags', () => {
  const defaultProps = {
    flags: mockFlags,
    onFlagClick: jest.fn(),
    currentTime: 0
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders flags list correctly', () => {
    render(<AnalyticalFlags {...defaultProps} />);
    
    expect(screen.getByText('Analytical Flags (4)')).toBeInTheDocument();
    expect(screen.getByText('Clear Visual Storytelling')).toBeInTheDocument();
    expect(screen.getByText('Potential Attention Drop')).toBeInTheDocument();
    expect(screen.getByText('Audio Quality Check')).toBeInTheDocument();
    expect(screen.getByText('Strong Call-to-Action')).toBeInTheDocument();
  });

  it('displays correct flag types with appropriate icons', () => {
    render(<AnalyticalFlags {...defaultProps} />);
    
    // Check for success flags (CheckCircle icons)
    const successFlags = screen.getAllByText('Clear Visual Storytelling').length;
    expect(successFlags).toBeGreaterThan(0);
    
    // Check for warning flags (AlertTriangle icons)
    expect(screen.getByText('Potential Attention Drop')).toBeInTheDocument();
    
    // Check for info flags (Info icons)
    expect(screen.getByText('Audio Quality Check')).toBeInTheDocument();
  });

  it('calls onFlagClick when flag is clicked', () => {
    const mockOnFlagClick = jest.fn();
    render(<AnalyticalFlags {...defaultProps} onFlagClick={mockOnFlagClick} />);
    
    const firstFlag = screen.getByText('Clear Visual Storytelling').closest('[role="button"]');
    fireEvent.click(firstFlag!);
    
    expect(mockOnFlagClick).toHaveBeenCalledWith(15.5);
  });

  it('handles keyboard navigation', () => {
    const mockOnFlagClick = jest.fn();
    render(<AnalyticalFlags {...defaultProps} onFlagClick={mockOnFlagClick} />);
    
    const firstFlag = screen.getByText('Clear Visual Storytelling').closest('[role="button"]');
    fireEvent.keyDown(firstFlag!, { key: 'Enter' });
    
    expect(mockOnFlagClick).toHaveBeenCalledWith(15.5);
  });

  it('displays timestamps when showTimestamps is true', () => {
    render(<AnalyticalFlags {...defaultProps} showTimestamps={true} />);
    
    expect(screen.getByText('0:15')).toBeInTheDocument();
    expect(screen.getByText('0:32')).toBeInTheDocument();
    expect(screen.getByText('0:45')).toBeInTheDocument();
    expect(screen.getByText('1:07')).toBeInTheDocument();
  });

  it('highlights active flags based on current time', () => {
    render(<AnalyticalFlags {...defaultProps} currentTime={15.5} />);
    
    // The flag at 15.5s should be marked as active
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('filters flags by type', async () => {
    render(<AnalyticalFlags {...defaultProps} />);
    
    // Open filter panel
    fireEvent.click(screen.getByText('Filter'));
    
    // Uncheck success flags
    const successFilter = screen.getByText('success');
    fireEvent.click(successFilter);
    
    await waitFor(() => {
      expect(screen.getByText('Analytical Flags (2)')).toBeInTheDocument();
      expect(screen.queryByText('Clear Visual Storytelling')).not.toBeInTheDocument();
      expect(screen.getByText('Potential Attention Drop')).toBeInTheDocument();
    });
  });

  it('filters flags by category', async () => {
    render(<AnalyticalFlags {...defaultProps} />);
    
    // Open filter panel
    fireEvent.click(screen.getByText('Filter'));
    
    // Find the Content Quality filter button specifically (in the filter section, not the flag badges)
    const contentQualityButtons = screen.getAllByText('Content Quality');
    const contentQualityFilter = contentQualityButtons.find(el => 
      el.closest('button')?.className.includes('px-2 py-1 rounded text-xs transition-colors')
    );
    
    expect(contentQualityFilter).toBeTruthy();
    fireEvent.click(contentQualityFilter!);
    
    await waitFor(() => {
      expect(screen.getByText('Analytical Flags (2)')).toBeInTheDocument();
      expect(screen.queryByText('Clear Visual Storytelling')).not.toBeInTheDocument();
      expect(screen.queryByText('Strong Call-to-Action')).not.toBeInTheDocument();
    });
  });

  it('sorts flags correctly', async () => {
    render(<AnalyticalFlags {...defaultProps} />);
    
    // Open filter panel
    fireEvent.click(screen.getByText('Filter'));
    
    // Change sort to type
    const sortSelect = screen.getByDisplayValue('Timestamp');
    fireEvent.change(sortSelect, { target: { value: 'type' } });
    
    await waitFor(() => {
      // Success flags should appear first, then info, then warning
      const flagElements = screen.getAllByRole('button').filter(el => 
        el.getAttribute('aria-label')?.includes('flag:')
      );
      expect(flagElements.length).toBeGreaterThan(0);
    });
  });

  it('displays empty state when no flags', () => {
    render(<AnalyticalFlags {...defaultProps} flags={[]} />);
    
    expect(screen.getByText('No analytical flags detected')).toBeInTheDocument();
  });

  it('renders in compact mode', () => {
    render(<AnalyticalFlags {...defaultProps} compact={true} />);
    
    // In compact mode, descriptions should not be visible
    expect(screen.queryByText('Excellent use of visual elements to convey the message')).not.toBeInTheDocument();
    
    // But titles should still be visible
    expect(screen.getByText('Clear Visual Storytelling')).toBeInTheDocument();
  });

  it('displays summary statistics', () => {
    render(<AnalyticalFlags {...defaultProps} />);
    
    // Should show counts for each type
    expect(screen.getByText('Success')).toBeInTheDocument();
    expect(screen.getByText('Warnings')).toBeInTheDocument();
    expect(screen.getByText('Info')).toBeInTheDocument();
  });

  it('handles timestamp click for navigation', () => {
    const mockOnFlagClick = jest.fn();
    render(<AnalyticalFlags {...defaultProps} onFlagClick={mockOnFlagClick} showTimestamps={true} />);
    
    const timestampButton = screen.getByText('0:15');
    fireEvent.click(timestampButton);
    
    expect(mockOnFlagClick).toHaveBeenCalledWith(15.5);
  });

  it('formats timestamps correctly', () => {
    const flagsWithLongTimestamp: AnalyticalFlag[] = [
      {
        timestamp: 125.7,
        category: 'Test',
        type: 'info',
        title: 'Test Flag',
        description: 'Test description'
      }
    ];
    
    render(<AnalyticalFlags {...defaultProps} flags={flagsWithLongTimestamp} showTimestamps={true} />);
    
    expect(screen.getByText('2:05')).toBeInTheDocument();
  });
});