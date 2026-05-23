// Accessibility utilities and helpers

export interface A11yConfig {
  announcePageChanges: boolean;
  enableKeyboardNavigation: boolean;
  enableScreenReaderSupport: boolean;
  enableHighContrast: boolean;
  enableReducedMotion: boolean;
}

class AccessibilityManager {
  private config: A11yConfig;
  private announcer: HTMLElement | null = null;
  private focusableElements: string = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]'
  ].join(', ');

  constructor(config: Partial<A11yConfig> = {}) {
    this.config = {
      announcePageChanges: true,
      enableKeyboardNavigation: true,
      enableScreenReaderSupport: true,
      enableHighContrast: false,
      enableReducedMotion: false,
      ...config
    };

    if (typeof window !== 'undefined') {
      this.initialize();
    }
  }

  private initialize() {
    this.createScreenReaderAnnouncer();
    this.setupKeyboardNavigation();
    this.detectUserPreferences();
  }

  private createScreenReaderAnnouncer() {
    if (!this.config.enableScreenReaderSupport) return;

    this.announcer = document.createElement('div');
    this.announcer.setAttribute('aria-live', 'polite');
    this.announcer.setAttribute('aria-atomic', 'true');
    this.announcer.className = 'sr-only';
    this.announcer.style.cssText = `
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      padding: 0 !important;
      margin: -1px !important;
      overflow: hidden !important;
      clip: rect(0, 0, 0, 0) !important;
      white-space: nowrap !important;
      border: 0 !important;
    `;
    document.body.appendChild(this.announcer);
  }

  private setupKeyboardNavigation() {
    if (!this.config.enableKeyboardNavigation) return;

    // Skip to main content link
    this.createSkipLink();

    // Focus management
    document.addEventListener('keydown', this.handleKeyboardNavigation.bind(this));

    // Focus visible indicator
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    });

    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-navigation');
    });
  }

  private createSkipLink() {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link';
    skipLink.style.cssText = `
      position: absolute;
      top: -40px;
      left: 6px;
      background: #000;
      color: #fff;
      padding: 8px;
      text-decoration: none;
      z-index: 9999;
      border-radius: 4px;
      transition: top 0.3s;
    `;

    skipLink.addEventListener('focus', () => {
      skipLink.style.top = '6px';
    });

    skipLink.addEventListener('blur', () => {
      skipLink.style.top = '-40px';
    });

    document.body.insertBefore(skipLink, document.body.firstChild);
  }

  private handleKeyboardNavigation(e: KeyboardEvent) {
    // Escape key handling
    if (e.key === 'Escape') {
      this.handleEscapeKey();
    }

    // Arrow key navigation for custom components
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      this.handleArrowKeyNavigation(e);
    }
  }

  private handleEscapeKey() {
    // Close modals, dropdowns, etc.
    const activeElement = document.activeElement as HTMLElement;
    
    // Check for modal
    const modal = activeElement?.closest('[role="dialog"]');
    if (modal) {
      const closeButton = modal.querySelector('[data-close-modal]') as HTMLElement;
      closeButton?.click();
      return;
    }

    // Check for dropdown
    const dropdown = activeElement?.closest('[role="listbox"], [role="menu"]');
    if (dropdown) {
      const trigger = document.querySelector(`[aria-controls="${dropdown.id}"]`) as HTMLElement;
      trigger?.focus();
      return;
    }

    // Blur current element
    activeElement?.blur();
  }

  private handleArrowKeyNavigation(e: KeyboardEvent) {
    const activeElement = document.activeElement as HTMLElement;
    const parent = activeElement?.closest('[role="listbox"], [role="menu"], [role="tablist"]');
    
    if (!parent) return;

    const items = Array.from(parent.querySelectorAll('[role="option"], [role="menuitem"], [role="tab"]')) as HTMLElement[];
    const currentIndex = items.indexOf(activeElement);
    
    if (currentIndex === -1) return;

    let nextIndex = currentIndex;

    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % items.length;
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        nextIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
        break;
    }

    if (nextIndex !== currentIndex) {
      e.preventDefault();
      items[nextIndex]?.focus();
    }
  }

  private detectUserPreferences() {
    // Detect reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.config.enableReducedMotion = true;
      document.documentElement.classList.add('reduce-motion');
    }

    // Detect high contrast preference
    if (window.matchMedia('(prefers-contrast: high)').matches) {
      this.config.enableHighContrast = true;
      document.documentElement.classList.add('high-contrast');
    }

    // Detect color scheme preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark-mode');
    }
  }

  // Public methods
  announce(message: string, priority: 'polite' | 'assertive' = 'polite') {
    if (!this.announcer || !this.config.enableScreenReaderSupport) return;

    this.announcer.setAttribute('aria-live', priority);
    this.announcer.textContent = message;

    // Clear after announcement
    setTimeout(() => {
      if (this.announcer) {
        this.announcer.textContent = '';
      }
    }, 1000);
  }

  announcePageChange(title: string) {
    if (!this.config.announcePageChanges) return;
    this.announce(`Navigated to ${title}`, 'polite');
  }

  focusElement(selector: string | HTMLElement) {
    const element = typeof selector === 'string' 
      ? document.querySelector(selector) as HTMLElement
      : selector;

    if (element) {
      element.focus();
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  trapFocus(container: HTMLElement) {
    const focusableElements = container.querySelectorAll(this.focusableElements) as NodeListOf<HTMLElement>;
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);

    // Focus first element
    firstElement?.focus();

    // Return cleanup function
    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  }

  getFocusableElements(container: HTMLElement = document.body): HTMLElement[] {
    return Array.from(container.querySelectorAll(this.focusableElements));
  }

  isElementVisible(element: HTMLElement): boolean {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && 
           rect.top >= 0 && rect.left >= 0 &&
           rect.bottom <= window.innerHeight && 
           rect.right <= window.innerWidth;
  }

  addLandmark(element: HTMLElement, role: string, label?: string) {
    element.setAttribute('role', role);
    if (label) {
      element.setAttribute('aria-label', label);
    }
  }

  setAriaExpanded(element: HTMLElement, expanded: boolean) {
    element.setAttribute('aria-expanded', expanded.toString());
  }

  setAriaSelected(element: HTMLElement, selected: boolean) {
    element.setAttribute('aria-selected', selected.toString());
  }

  setAriaPressed(element: HTMLElement, pressed: boolean) {
    element.setAttribute('aria-pressed', pressed.toString());
  }

  cleanup() {
    if (this.announcer) {
      document.body.removeChild(this.announcer);
      this.announcer = null;
    }
  }
}

// Global accessibility manager
export const a11yManager = new AccessibilityManager();

// React hooks for accessibility
export function useAnnouncer() {
  const announce = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    a11yManager.announce(message, priority);
  };

  const announcePageChange = (title: string) => {
    a11yManager.announcePageChange(title);
  };

  return { announce, announcePageChange };
}

export function useFocusManagement() {
  const focusElement = (selector: string | HTMLElement) => {
    a11yManager.focusElement(selector);
  };

  const trapFocus = (container: HTMLElement) => {
    return a11yManager.trapFocus(container);
  };

  const getFocusableElements = (container?: HTMLElement) => {
    return a11yManager.getFocusableElements(container);
  };

  return { focusElement, trapFocus, getFocusableElements };
}

export function useKeyboardNavigation(onEscape?: () => void, onEnter?: () => void) {
  const handleKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        onEscape?.();
        break;
      case 'Enter':
        onEnter?.();
        break;
    }
  };

  return { handleKeyDown };
}

// Accessibility validation utilities
export function validateAccessibility(element: HTMLElement): string[] {
  const issues: string[] = [];

  // Check for missing alt text on images
  const images = element.querySelectorAll('img');
  images.forEach((img, index) => {
    if (!img.alt && !img.getAttribute('aria-label')) {
      issues.push(`Image ${index + 1} missing alt text`);
    }
  });

  // Check for missing labels on form elements
  const formElements = element.querySelectorAll('input, textarea, select');
  formElements.forEach((el, index) => {
    const hasLabel = el.getAttribute('aria-label') || 
                    el.getAttribute('aria-labelledby') ||
                    element.querySelector(`label[for="${el.id}"]`);
    
    if (!hasLabel) {
      issues.push(`Form element ${index + 1} missing label`);
    }
  });

  // Check for missing headings structure
  const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6');
  if (headings.length === 0) {
    issues.push('No heading structure found');
  }

  // Check for low contrast (simplified check)
  const textElements = element.querySelectorAll('p, span, div, a, button');
  textElements.forEach((el, index) => {
    const styles = window.getComputedStyle(el);
    const color = styles.color;
    const backgroundColor = styles.backgroundColor;
    
    // This is a simplified check - in production, use a proper contrast ratio calculator
    if (color === backgroundColor) {
      issues.push(`Element ${index + 1} may have contrast issues`);
    }
  });

  return issues;
}