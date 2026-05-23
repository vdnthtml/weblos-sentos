import { parseBedrockAnalysis, isAnalysisError } from '@/lib/bedrockMarkdownParser';

/**
 * Unit tests for Bedrock data extraction logic
 * Tests the data extraction paths used in the analysis page
 * Requirements: 1.5, 4.4 - Test error handling and different response formats
 */

describe('Bedrock Data Extraction Logic', () => {
  // Helper function to simulate the data extraction logic from analysis page
  const extractBedrockContent = (realData: any): string | null => {
    return realData?.results?.analysis?.bedrock?.data?.analysis || 
           realData?.results?.analysis?.bedrock?.analysis || 
           realData?.results?.analysis?.bedrock?.data ||
           realData?.results?.analysis?.bedrock;
  };

  describe('Data extraction with different response formats', () => {
    it('should extract from primary path: realData.results.analysis.bedrock.data.analysis', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: '# Video Performance Analysis\n\n**Video Title:** "Test Video"'
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "Test Video"');
      expect(typeof extracted).toBe('string');
    });

    it('should fallback to realData.results.analysis.bedrock.analysis', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              analysis: '# Video Performance Analysis\n\n**Video Title:** "Fallback Test"'
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "Fallback Test"');
    });

    it('should fallback to realData.results.analysis.bedrock.data', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: '# Video Performance Analysis\n\n**Video Title:** "Data Fallback"'
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "Data Fallback"');
    });

    it('should fallback to realData.results.analysis.bedrock', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: '# Video Performance Analysis\n\n**Video Title:** "Direct Bedrock"'
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "Direct Bedrock"');
    });

    it('should handle nested object with analysis as object instead of string', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: {
                  content: '# Video Performance Analysis',
                  metadata: { model: 'claude' }
                }
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toEqual({
        content: '# Video Performance Analysis',
        metadata: { model: 'claude' }
      });
    });

    it('should prioritize primary path over fallback paths', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: 'PRIMARY_PATH_CONTENT'
              },
              analysis: 'FALLBACK_PATH_CONTENT',
              fallback: 'SHOULD_NOT_USE_THIS'
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe('PRIMARY_PATH_CONTENT');
    });
  });

  describe('Error handling scenarios for missing or malformed data', () => {
    it('should return undefined for completely missing data', () => {
      const mockData = {};
      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBeUndefined();
    });

    it('should return undefined for null input', () => {
      const extracted = extractBedrockContent(null);
      expect(extracted).toBeUndefined();
    });

    it('should return undefined for undefined input', () => {
      const extracted = extractBedrockContent(undefined);
      expect(extracted).toBeUndefined();
    });

    it('should return undefined when results is missing', () => {
      const mockData = {
        status: 'completed'
      };
      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBeUndefined();
    });

    it('should return undefined when analysis is missing', () => {
      const mockData = {
        results: {
          video: { url: 'test.mp4' }
        }
      };
      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBeUndefined();
    });

    it('should return undefined when bedrock is missing', () => {
      const mockData = {
        results: {
          analysis: {
            metadata: { duration: 30 }
          }
        }
      };
      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBeUndefined();
    });

    it('should fallback through paths when some are empty', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: null
              },
              analysis: undefined,
              data: '',
              fallback: null
            }
          }
        }
      };
      const extracted = extractBedrockContent(mockData);
      // The logic uses || operator, so it will return the bedrock object when all paths are falsy
      expect(extracted).toEqual({
        data: {
          analysis: null
        },
        analysis: undefined,
        data: '',
        fallback: null
      });
    });

    it('should handle malformed nested structure gracefully', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                // Missing analysis property
                metadata: { model: 'claude' }
              }
            }
          }
        }
      };
      const extracted = extractBedrockContent(mockData);
      expect(extracted).toEqual({ metadata: { model: 'claude' } }); // Should get the data object
    });

    it('should handle circular references without crashing', () => {
      const mockData: any = {
        results: {
          analysis: {
            bedrock: {}
          }
        }
      };
      // Create circular reference
      mockData.results.analysis.bedrock.circular = mockData;

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toEqual({ circular: mockData }); // Should get the bedrock object with circular reference
    });
  });

  describe('Content formatting and display logic', () => {
    it('should preserve markdown formatting in extracted content', () => {
      const markdownContent = `# Video Performance Analysis

**Video Title:** "Test Video"

## Analysis at a Glance

| Metric | Value |
| :--- | :--- |
| Total Scenes | 3 |
| Avg. Scene Duration | 9.6 seconds |

### **Chronological Scene Analysis**

#### SCENE 1: Hook Setup (0.0s - 8.5s)

> Welcome to my channel!

* **Visuals:** Test visuals
* **Audio:** Test audio
* **Objective Flags:** [Clarity] Test flag

**Atmosphere & Impact:**
Test atmosphere content.

### **Actionable Summary of Findings**

✅ **(0.0s) [Clarity] Test Flag:** Test description.
⚠️ **(5.0s) [Pacing] Warning Flag:** Warning description.`;

      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: markdownContent
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe(markdownContent);
      
      // Test that the content can be parsed successfully
      const parsed = parseBedrockAnalysis(extracted as string);
      expect(isAnalysisError(parsed)).toBe(false);
      
      if (!isAnalysisError(parsed)) {
        expect(parsed.title).toBe('Test Video');
        expect(parsed.metrics.totalScenes).toBe(3);
        expect(parsed.scenes).toHaveLength(1);
        expect(parsed.flags).toHaveLength(2);
      }
    });

    it('should handle content with special characters and unicode', () => {
      const specialContent = `# Video Performance Analysis 🎬

**Video Title:** "Test with émojis & spëcial chars"

## Analysis at a Glance

| Metric | Value |
| :--- | :--- |
| Total Scenes | 2 |

#### SCENE 1: Spëcial Content (0.0s - 10.0s)

> Content with émojis 🚀 and special characters: àáâãäå

* **Visuals:** Test with unicode: ñ, ü, ç
* **Audio:** Audio with symbols: @#$%^&*()
* **Objective Flags:** [Test] Unicode test ✓

### **Actionable Summary of Findings**

✅ **(0.0s) [Test] Unicode Flag:** Description with émojis 🎯`;

      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: specialContent
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe(specialContent);
      expect(extracted).toContain('émojis');
      expect(extracted).toContain('🎬');
      expect(extracted).toContain('spëcial');
      expect(extracted).toContain('✓');
    });

    it('should handle very large content without performance issues', () => {
      // Create large content (simulate real-world large analysis)
      const baseScene = `#### SCENE 1: Test Scene (0.0s - 10.0s)

> This is a test scene with some content.

* **Visuals:** Test visuals description
* **Audio:** Test audio description  
* **Objective Flags:** [Test] Test flag

**Atmosphere & Impact:**
Test atmosphere description with more content.

`;
      
      const largeContent = `# Video Performance Analysis

**Video Title:** "Large Content Test"

## Analysis at a Glance

| Metric | Value |
| :--- | :--- |
| Total Scenes | 100 |

### **Chronological Scene Analysis**

${baseScene.repeat(100)}

### **Actionable Summary of Findings**

${'✅ **(0.0s) [Test] Test Flag:** Test description.\n'.repeat(50)}`;

      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: largeContent
              }
            }
          }
        }
      };

      const startTime = Date.now();
      const extracted = extractBedrockContent(mockData);
      const extractionTime = Date.now() - startTime;

      expect(extracted).toBe(largeContent);
      expect(extractionTime).toBeLessThan(100); // Should extract quickly
      expect(extracted!.length).toBeGreaterThan(10000); // Verify it's actually large
    });

    it('should handle empty string content', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: ''
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      // Empty string is falsy, so it will fallback to the data object
      expect(extracted).toEqual({ analysis: '' });
    });

    it('should handle whitespace-only content', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: '   \n\t  \r\n  '
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe('   \n\t  \r\n  ');
      
      // Test that parser handles whitespace-only content appropriately
      const parsed = parseBedrockAnalysis(extracted as string);
      expect(isAnalysisError(parsed)).toBe(true);
      
      if (isAnalysisError(parsed)) {
        expect(parsed.type).toBe('no_data');
      }
    });
  });

  describe('Integration with parsing logic', () => {
    it('should work seamlessly with parseBedrockAnalysis function', () => {
      const validMarkdown = `# Video Performance Analysis

**Video Title:** "Integration Test"

## Analysis at a Glance

| Metric | Value |
| :--- | :--- |
| Total Scenes | 2 |
| Avg. Scene Duration | 15.0 seconds |

#### SCENE 1: Test Scene (0.0s - 15.0s)

> Test narrative beat

* **Visuals:** Test visuals
* **Audio:** Test audio
* **Objective Flags:** [Test] Test flag

### **Actionable Summary of Findings**

✅ **(0.0s) [Test] Integration Flag:** Test integration.`;

      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: validMarkdown
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBeTruthy();
      
      const parsed = parseBedrockAnalysis(extracted as string);
      expect(isAnalysisError(parsed)).toBe(false);
      
      if (!isAnalysisError(parsed)) {
        expect(parsed.title).toBe('Integration Test');
        expect(parsed.metrics.totalScenes).toBe(2);
        expect(parsed.metrics.avgSceneDuration).toBe(15.0);
        expect(parsed.scenes).toHaveLength(1);
        expect(parsed.flags).toHaveLength(1);
        expect(parsed.summary).toBeDefined();
        expect(typeof parsed.summary).toBe('string');
      }
    });

    it('should handle extraction and parsing of malformed content', () => {
      const malformedContent = 'This is not valid Bedrock markdown content';
      
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: malformedContent
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toBe(malformedContent);
      
      const parsed = parseBedrockAnalysis(extracted as string);
      expect(isAnalysisError(parsed)).toBe(true); // Parser should return error for malformed content
      
      if (isAnalysisError(parsed)) {
        expect(parsed.type).toBe('parsing_error');
        expect(parsed.message).toContain('Analysis format issue');
      }
    });

    it('should handle extraction of null content and parsing gracefully', () => {
      const mockData = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: null
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockData);
      expect(extracted).toEqual({ analysis: null });
      
      // Test that parser handles null input appropriately
      const parsed = parseBedrockAnalysis(extracted as any);
      expect(isAnalysisError(parsed)).toBe(true);
      
      if (isAnalysisError(parsed)) {
        expect(parsed.type).toBe('no_data');
        expect(parsed.message).toBe('No analysis data available');
      }
    });
  });

  describe('Real-world data structure variations', () => {
    it('should handle AWS Lambda response format', () => {
      const mockLambdaResponse = {
        statusCode: 200,
        body: {
          results: {
            analysis: {
              bedrock: {
                data: {
                  analysis: '# Video Performance Analysis\n\n**Video Title:** "Lambda Test"',
                  metadata: {
                    model: 'claude-3-sonnet',
                    timestamp: '2024-01-01T00:00:00Z'
                  }
                }
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockLambdaResponse.body);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "Lambda Test"');
    });

    it('should handle API Gateway response format', () => {
      const mockApiResponse = {
        success: true,
        data: {
          results: {
            analysis: {
              bedrock: {
                data: {
                  analysis: '# Video Performance Analysis\n\n**Video Title:** "API Test"'
                }
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockApiResponse.data);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "API Test"');
    });

    it('should handle Step Functions response format', () => {
      const mockStepFunctionResponse = {
        executionArn: 'arn:aws:states:us-east-1:123456789012:execution:test',
        output: {
          results: {
            analysis: {
              bedrock: {
                analysis: '# Video Performance Analysis\n\n**Video Title:** "Step Function Test"'
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockStepFunctionResponse.output);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "Step Function Test"');
    });

    it('should handle legacy response format', () => {
      const mockLegacyResponse = {
        results: {
          analysis: {
            bedrock: '# Video Performance Analysis\n\n**Video Title:** "Legacy Test"'
          }
        }
      };

      const extracted = extractBedrockContent(mockLegacyResponse);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "Legacy Test"');
    });

    it('should handle mixed data types in response', () => {
      const mockMixedResponse = {
        results: {
          analysis: {
            bedrock: {
              data: {
                analysis: '# Video Performance Analysis\n\n**Video Title:** "Mixed Test"',
                rawData: { scenes: [], flags: [] },
                timestamp: 1234567890,
                isProcessed: true
              },
              metadata: {
                version: '1.0',
                processingTime: 45.2
              }
            }
          }
        }
      };

      const extracted = extractBedrockContent(mockMixedResponse);
      expect(extracted).toBe('# Video Performance Analysis\n\n**Video Title:** "Mixed Test"');
    });
  });
});