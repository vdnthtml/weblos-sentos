import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import HighlightedText from '@/components/video/HighlightedText';

describe('HighlightedText', () => {
  it('renders text without highlighting when no search query', () => {
    render(<HighlightedText text="Hello World" searchQuery="" />);
    
    expect(screen.getByText('Hello World')).toBeInTheDocument();
    expect(screen.queryByRole('mark')).not.toBeInTheDocument();
  });

  it('highlights matching text case-insensitively', () => {
    render(<HighlightedText text="Hello World" searchQuery="world" />);
    
    expect(screen.getByText('Hello ')).toBeInTheDocument();
    expect(screen.getByText('World')).toBeInTheDocument();
    
    const highlightedElement = screen.getByText('World');
    expect(highlightedElement.tagName).toBe('MARK');
  });

  it('highlights multiple matches', () => {
    render(<HighlightedText text="Test video test" searchQuery="test" />);
    
    const highlightedElements = screen.getAllByText('Test');
    expect(highlightedElements).toHaveLength(2);
    highlightedElements.forEach(element => {
      expect(element.tagName).toBe('MARK');
    });
  });

  it('handles partial word matches', () => {
    render(<HighlightedText text="Testing video" searchQuery="test" />);
    
    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('ing video')).toBeInTheDocument();
    
    const highlightedElement = screen.getByText('Test');
    expect(highlightedElement.tagName).toBe('MARK');
  });

  it('applies custom className', () => {
    const { container } = render(
      <HighlightedText 
        text="Hello World" 
        searchQuery="" 
        className="custom-class" 
      />
    );
    
    const spanElement = container.querySelector('span');
    expect(spanElement).toHaveClass('custom-class');
  });

  it('handles empty text', () => {
    render(<HighlightedText text="" searchQuery="test" />);
    
    expect(screen.queryByText('test')).not.toBeInTheDocument();
  });

  it('handles whitespace in search query', () => {
    render(<HighlightedText text="Hello World" searchQuery="  hello  " />);
    
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText(' World')).toBeInTheDocument();
    
    const highlightedElement = screen.getByText('Hello');
    expect(highlightedElement.tagName).toBe('MARK');
  });

  it('highlights overlapping matches correctly', () => {
    render(<HighlightedText text="aaaa" searchQuery="aa" />);
    
    // Should highlight the first occurrence of "aa"
    const highlightedElements = screen.getAllByText('aa');
    expect(highlightedElements.length).toBeGreaterThan(0);
  });
});