import { BedrockScene, AnalyticalFlag, ParsedBedrockAnalysis, AnalysisErrorState } from '@/types/bedrock';

/**
 * Bedrock Markdown Parser
 * Optimized parser with memoization for better performance
 * Parses Bedrock AI analysis markdown into structured data
 * Handles scene extraction, metrics parsing, and analytical flags
 */

// Memoization cache for parsed results
const parseCache = new Map<string, ParsedBedrockAnalysis | AnalysisErrorState>();
const MAX_CACHE_SIZE = 50; // Limit cache size to prevent memory leaks

export class BedrockMarkdownParser {

  
  private static readonly METRICS_PATTERNS = {
    totalScenes: /\|\s*Total Scenes\s*\|\s*(\d+)\s*\|/i,
    avgSceneDuration: /\|\s*Avg\.\s*Scene Duration\s*\|\s*([0-9.]+)\s*seconds?\s*\|/i,
    textMatches: /\|\s*Transcript & On-Screen Text Matches\s*\|\s*(\d+)\s*\|/i,
    jargonDetections: /\|\s*Jargon Detections\s*\|\s*(\d+)\s*\|/i,
    ramblingDetections: /\|\s*Rambling Detections\s*\|\s*(\d+)\s*\|/i
  };

  private static readonly FLAGS_PATTERN = /(✅|⚠️|❌)\s*\*\*\(([0-9.]+)s\)\s*\[([^\]]+)\]\s*([^:]+):\*\*\s*([^\n]+)/g;
  
  private static readonly SUMMARY_FLAGS_PATTERN = /\*\s*\*\*\(([0-9.]+)s\)\s*\[([^\]]+)\]\s*([^:]+):\*\*\s*([^\n]+)/g;

  private static readonly TITLE_PATTERN = /\*\*Video Title:\*\*\s*"?([^"]+)"?/i;
  
  private static readonly SUMMARY_PATTERN = /### \*\*Actionable Summary of Findings\*\*([\s\S]*?)(?=\n\n|$)/i;

  /**
   * Parse Bedrock markdown analysis into structured data with enhanced error handling
   */
  public static parseAnalysis(markdown: string): ParsedBedrockAnalysis | AnalysisErrorState {
    try {
      if (!markdown || typeof markdown !== 'string') {
        return {
          type: 'no_data',
          message: 'No analysis data available',
          fallbackContent: ''
        };
      }

      // Check for empty or whitespace-only content
      if (markdown.trim().length === 0) {
        return {
          type: 'no_data',
          message: 'Analysis is empty or still processing',
          fallbackContent: ''
        };
      }

      // Check cache first
      const cacheKey = this.generateCacheKey(markdown);
      if (parseCache.has(cacheKey)) {
        return parseCache.get(cacheKey)!;
      }

      // Validate markdown structure before parsing
      const validationResult = this.validateMarkdownStructure(markdown);
      if (!validationResult.isValid) {
        console.warn('Markdown structure validation failed:', validationResult.issues);
        
        // Try to create fallback analysis
        const fallbackAnalysis = this.createFallbackAnalysis(markdown);
        const errorResult: AnalysisErrorState = {
          type: 'parsing_error',
          message: `Analysis format issue: ${validationResult.issues.join(', ')}`,
          fallbackContent: fallbackAnalysis.summary || markdown
        };
        
        this.cacheResult(cacheKey, errorResult);
        return errorResult;
      }

      // Parse if not in cache
      const title = this.extractTitle(markdown);
      const metrics = this.extractMetrics(markdown);
      const scenes = this.extractScenes(markdown);
      const flags = this.extractFlags(markdown);
      const summary = this.extractSummary(markdown);

      // Validate parsed results
      const result: ParsedBedrockAnalysis = {
        title,
        metrics,
        scenes,
        flags,
        summary
      };

      if (!this.validateParsedAnalysis(result)) {
        console.warn('Parsed analysis validation failed');
        const errorResult: AnalysisErrorState = {
          type: 'parsing_error',
          message: 'Parsed analysis data is incomplete or invalid',
          fallbackContent: markdown
        };
        
        this.cacheResult(cacheKey, errorResult);
        return errorResult;
      }

      // Cache the result
      this.cacheResult(cacheKey, result);

      return result;
    } catch (error) {
      console.error('Error parsing Bedrock markdown:', error);
      
      // Provide more specific error messages based on error type
      let errorMessage = 'Failed to parse analysis data';
      if (error instanceof SyntaxError) {
        errorMessage = 'Analysis contains invalid syntax';
      } else if (error instanceof RangeError) {
        errorMessage = 'Analysis data is too large or contains invalid ranges';
      } else if (error instanceof TypeError) {
        errorMessage = 'Analysis data has unexpected format';
      }

      const errorResult: AnalysisErrorState = {
        type: 'parsing_error',
        message: errorMessage,
        fallbackContent: markdown
      };
      
      // Cache error results too to avoid repeated parsing failures
      const cacheKey = this.generateCacheKey(markdown);
      this.cacheResult(cacheKey, errorResult);
      
      return errorResult;
    }
  }

  /**
   * Generate cache key for markdown content
   */
  private static generateCacheKey(markdown: string): string {
    // Use a simple hash of the markdown content
    let hash = 0;
    for (let i = 0; i < markdown.length; i++) {
      const char = markdown.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }

  /**
   * Cache parsing result with size limit
   */
  private static cacheResult(key: string, result: ParsedBedrockAnalysis | AnalysisErrorState): void {
    // Clear oldest entries if cache is full
    if (parseCache.size >= MAX_CACHE_SIZE) {
      const firstKey = parseCache.keys().next().value;
      if (firstKey !== undefined) {
        parseCache.delete(firstKey);
      }
    }
    
    parseCache.set(key, result);
  }

  /**
   * Clear parsing cache (useful for testing or memory management)
   */
  public static clearCache(): void {
    parseCache.clear();
  }

  /**
   * Extract video title from markdown
   */
  private static extractTitle(markdown: string): string {
    const match = markdown.match(this.TITLE_PATTERN);
    return match ? match[1].trim() : 'Video Analysis';
  }

  /**
   * Extract performance metrics from markdown table
   */
  private static extractMetrics(markdown: string): ParsedBedrockAnalysis['metrics'] {
    const defaultMetrics = {
      totalScenes: 0,
      avgSceneDuration: 0,
      textMatches: 0,
      jargonDetections: 0,
      ramblingDetections: 0
    };

    try {
      const metrics = { ...defaultMetrics };
      
      Object.entries(this.METRICS_PATTERNS).forEach(([key, pattern]) => {
        const match = markdown.match(pattern);
        if (match) {
          const value = parseFloat(match[1]);
          if (!isNaN(value)) {
            (metrics as any)[key] = value;
          }
        }
      });

      return metrics;
    } catch (error) {
      console.warn('Error extracting metrics:', error);
      return defaultMetrics;
    }
  }

  /**
   * Extract scene information with timestamps
   */
  private static extractScenes(markdown: string): BedrockScene[] {
    const scenes: BedrockScene[] = [];
    
    try {
      // Split by scene headers first
      const sceneBlocks = markdown.split(/(?=#### SCENE \d+:)/);
      
      for (const block of sceneBlocks) {
        if (!block.trim() || !block.includes('#### SCENE')) continue;
        
        // Extract scene header info
        const firstLine = block.split('\n')[0];
        const headerMatch = firstLine.match(/#### SCENE (\d+): (.+?) \(([0-9.]+)s - ([0-9.]+)s\)/);
        if (!headerMatch) continue;
        
        const [, sceneIdStr, title, startTimeStr, endTimeStr] = headerMatch;
        const sceneId = parseInt(sceneIdStr, 10);
        const startTime = parseFloat(startTimeStr);
        const endTime = parseFloat(endTimeStr);
        
        if (isNaN(sceneId) || isNaN(startTime) || isNaN(endTime)) continue;
        
        // Extract narrative beat (the quoted text)
        const narrativeMatch = block.match(/>\s*([^*]+?)(?=\n\s*\*)/);
        const narrativeBeat = narrativeMatch ? narrativeMatch[1].trim() : '';
        
        // Extract visuals, audio, and flags
        const visualsMatch = block.match(/\*\s*\*\*Visuals:\*\*\s*([^*]+?)(?=\n\s*\*)/);
        const audioMatch = block.match(/\*\s*\*\*Audio:\*\*\s*([^*]+?)(?=\n\s*\*)/);
        const flagsMatch = block.match(/\*\s*\*\*Objective Flags:\*\*\s*([^*]+?)(?=\n\s*\*\*)/);
        
        // Extract atmosphere & impact
        const atmosphereMatch = block.match(/\*\*Atmosphere & Impact:\*\*\s*([\s\S]*?)(?=\n#### SCENE|\n---|\n### |$)/);
        
        const visuals = visualsMatch ? visualsMatch[1].trim() : '';
        const audio = audioMatch ? audioMatch[1].trim() : '';
        const objectiveFlags = flagsMatch ? flagsMatch[1].trim() : '';
        const atmosphereImpact = atmosphereMatch ? atmosphereMatch[1].trim() : '';
        
        scenes.push({
          sceneId,
          title: title.trim(),
          startTime,
          endTime,
          narrativeBeat,
          transcript: `Visuals: ${visuals}\nAudio: ${audio}\nObjective Flags: ${objectiveFlags}\n\nAtmosphere & Impact:\n${atmosphereImpact}`
        });
      }

      return scenes.sort((a, b) => a.sceneId - b.sceneId);
    } catch (error) {
      console.warn('Error extracting scenes:', error);
      return [];
    }
  }

  /**
   * Extract analytical flags with visual indicators
   */
  private static extractFlags(markdown: string): AnalyticalFlag[] {
    const flags: AnalyticalFlag[] = [];
    
    try {
      // Extract flags from scene sections (with visual indicators)
      let match;
      const pattern = new RegExp(this.FLAGS_PATTERN.source, this.FLAGS_PATTERN.flags);
      
      while ((match = pattern.exec(markdown)) !== null) {
        const [, indicator, timestampStr, category, title, description] = match;
        
        const timestamp = parseFloat(timestampStr);
        if (!isNaN(timestamp)) {
          let type: AnalyticalFlag['type'] = 'info';
          
          switch (indicator) {
            case '✅':
              type = 'success';
              break;
            case '⚠️':
              type = 'warning';
              break;
            case '❌':
              type = 'warning'; // Treat errors as warnings for UI purposes
              break;
          }

          flags.push({
            timestamp,
            category: category.trim(),
            type,
            title: title.trim(),
            description: description.trim()
          });
        }
      }

      // Extract flags from summary section (without visual indicators)
      const summaryPattern = new RegExp(this.SUMMARY_FLAGS_PATTERN.source, this.SUMMARY_FLAGS_PATTERN.flags);
      
      while ((match = summaryPattern.exec(markdown)) !== null) {
        const [, timestampStr, category, title, description] = match;
        
        const timestamp = parseFloat(timestampStr);
        if (!isNaN(timestamp)) {
          // Check if this flag already exists (avoid duplicates)
          const existingFlag = flags.find(f => 
            f.timestamp === timestamp && 
            f.category.toLowerCase() === category.trim().toLowerCase() &&
            f.title.toLowerCase() === title.trim().toLowerCase()
          );
          
          if (!existingFlag) {
            flags.push({
              timestamp,
              category: category.trim(),
              type: 'success', // Default to success for summary flags
              title: title.trim(),
              description: description.trim()
            });
          }
        }
      }

      return flags.sort((a, b) => a.timestamp - b.timestamp);
    } catch (error) {
      console.warn('Error extracting flags:', error);
      return [];
    }
  }

  /**
   * Extract summary section from markdown
   */
  private static extractSummary(markdown: string): string {
    try {
      const match = markdown.match(this.SUMMARY_PATTERN);
      return match ? match[1].trim() : '';
    } catch (error) {
      console.warn('Error extracting summary:', error);
      return '';
    }
  }

  /**
   * Validate parsed analysis data
   */
  public static validateParsedAnalysis(analysis: ParsedBedrockAnalysis): boolean {
    try {
      return (
        typeof analysis.title === 'string' &&
        typeof analysis.metrics === 'object' &&
        Array.isArray(analysis.scenes) &&
        Array.isArray(analysis.flags) &&
        typeof analysis.summary === 'string'
      );
    } catch {
      return false;
    }
  }

  /**
   * Extract timestamps from markdown for video navigation
   */
  public static extractTimestamps(markdown: string): number[] {
    const timestamps: Set<number> = new Set();
    
    try {
      // Extract scene timestamps
      const scenes = this.extractScenes(markdown);
      scenes.forEach(scene => {
        timestamps.add(scene.startTime);
        timestamps.add(scene.endTime);
      });

      // Extract flag timestamps
      const flags = this.extractFlags(markdown);
      flags.forEach(flag => {
        timestamps.add(flag.timestamp);
      });

      return Array.from(timestamps).sort((a, b) => a - b);
    } catch (error) {
      console.warn('Error extracting timestamps:', error);
      return [];
    }
  }

  /**
   * Get scene at specific timestamp
   */
  public static getSceneAtTimestamp(scenes: BedrockScene[], timestamp: number): BedrockScene | null {
    try {
      return scenes.find(scene => 
        timestamp >= scene.startTime && timestamp <= scene.endTime
      ) || null;
    } catch {
      return null;
    }
  }

  /**
   * Get flags near timestamp (within 1 second)
   */
  public static getFlagsNearTimestamp(flags: AnalyticalFlag[], timestamp: number, tolerance: number = 1): AnalyticalFlag[] {
    try {
      return flags.filter(flag => 
        Math.abs(flag.timestamp - timestamp) <= tolerance
      );
    } catch {
      return [];
    }
  }

  /**
   * Get scene boundaries for video navigation
   */
  public static getSceneBoundaries(scenes: BedrockScene[]): { timestamp: number; sceneId: number; type: 'start' | 'end' }[] {
    const boundaries: { timestamp: number; sceneId: number; type: 'start' | 'end' }[] = [];
    
    scenes.forEach(scene => {
      boundaries.push(
        { timestamp: scene.startTime, sceneId: scene.sceneId, type: 'start' },
        { timestamp: scene.endTime, sceneId: scene.sceneId, type: 'end' }
      );
    });
    
    return boundaries.sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * Get next scene from current timestamp
   */
  public static getNextScene(scenes: BedrockScene[], currentTime: number): BedrockScene | null {
    return scenes.find(scene => scene.startTime > currentTime) || null;
  }

  /**
   * Get previous scene from current timestamp
   */
  public static getPreviousScene(scenes: BedrockScene[], currentTime: number): BedrockScene | null {
    const previousScenes = scenes.filter(scene => scene.endTime < currentTime);
    return previousScenes.length > 0 ? previousScenes[previousScenes.length - 1] : null;
  }

  /**
   * Validate markdown structure before parsing
   */
  private static validateMarkdownStructure(markdown: string): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];
    
    try {
      // Check for basic markdown indicators
      if (!markdown.includes('**') && !markdown.includes('##') && !markdown.includes('|')) {
        issues.push('Missing markdown formatting');
      }

      // Check for scene headers
      if (!markdown.includes('SCENE') && !markdown.includes('Scene')) {
        issues.push('No scene information found');
      }

      // Check for metrics table
      if (!markdown.includes('Total Scenes') && !markdown.includes('|')) {
        issues.push('No metrics table found');
      }

      // Check minimum length
      if (markdown.length < 100) {
        issues.push('Content too short');
      }

      // Check for common error indicators
      if (markdown.toLowerCase().includes('error') || 
          markdown.toLowerCase().includes('failed') ||
          markdown.toLowerCase().includes('timeout')) {
        issues.push('Content contains error indicators');
      }

      return {
        isValid: issues.length === 0,
        issues
      };
    } catch (error) {
      return {
        isValid: false,
        issues: ['Validation failed due to unexpected error']
      };
    }
  }

  /**
   * Handle malformed markdown with fallback rendering
   */
  public static createFallbackAnalysis(markdown: string): ParsedBedrockAnalysis {
    try {
      // Try to extract any usable information
      const lines = markdown.split('\n').filter(line => line.trim().length > 0);
      const title = lines.find(line => line.includes('Video') || line.includes('Title')) || 'Analysis (Partial)';
      
      // Look for any numeric data that might be metrics
      const numbers = markdown.match(/\d+/g) || [];
      const scenes = markdown.match(/scene/gi) || [];
      
      return {
        title: title.replace(/[*#|]/g, '').trim(),
        metrics: {
          totalScenes: scenes.length,
          avgSceneDuration: numbers.length > 0 ? parseInt(numbers[0]) : 0,
          textMatches: numbers.length > 1 ? parseInt(numbers[1]) : 0,
          jargonDetections: 0,
          ramblingDetections: 0
        },
        scenes: [],
        flags: [],
        summary: markdown.length > 500 ? markdown.substring(0, 500) + '...' : markdown
      };
    } catch (error) {
      return {
        title: 'Analysis (Partial)',
        metrics: {
          totalScenes: 0,
          avgSceneDuration: 0,
          textMatches: 0,
          jargonDetections: 0,
          ramblingDetections: 0
        },
        scenes: [],
        flags: [],
        summary: 'Analysis data is being processed...'
      };
    }
  }
}

/**
 * Utility function for easy parsing
 */
export function parseBedrockAnalysis(markdown: string): ParsedBedrockAnalysis | AnalysisErrorState {
  return BedrockMarkdownParser.parseAnalysis(markdown);
}

/**
 * Utility function to check if result is an error
 */
export function isAnalysisError(result: ParsedBedrockAnalysis | AnalysisErrorState): result is AnalysisErrorState {
  return 'type' in result && 'message' in result;
}