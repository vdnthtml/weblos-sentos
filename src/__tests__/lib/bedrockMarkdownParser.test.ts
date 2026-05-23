import { BedrockMarkdownParser, parseBedrockAnalysis, isAnalysisError } from '@/lib/bedrockMarkdownParser';
import { BedrockScene, AnalyticalFlag, ParsedBedrockAnalysis } from '@/types/bedrock';

// Real Bedrock analysis data for testing
const REAL_BEDROCK_MARKDOWN = `# Video Performance Analysis

**Video Title:** "[Video Title Not Provided]"

## Analysis at a Glance

| Metric | Value |
| :--- | :--- |
| Total Scenes | 3 |
| Avg. Scene Duration | 9.6 seconds | 
| Transcript & On-Screen Text Matches | 3 |
| Jargon Detections | 0 |
| Rambling Detections | 0 |

---

### **Chronological Scene Analysis**

---

#### SCENE 1: Hook Setup (0.0s - 8.5s)

> Welcome to my channel! Are you struggling with low video engagement? Today I'm going to show you the three secrets that increased my views by 400%.

* **Visuals:** A single person is shown speaking directly to the viewer, with key phrases appearing on screen.
* **Audio:** Only the speaker's voice is heard, delivered with emphasis. The silence around it sharpens focus on the words.
* **Objective Flags:** [Clarity] Visual-Verbal Synergy

**Atmosphere & Impact:**
The reinforcement of spoken words with on-screen text ensures maximum clarity, while the absence of music channels all attention to the speaker. The forceful vocal delivery and direct question create an engaging hook.

#### SCENE 2: Call to Action (CTA) (8.5s - 18.2s)  

> As a content creator with over 5 years of experience and 2 million subscribers, I've tested every strategy in the book.

* **Visuals:** A single person is shown speaking directly to the viewer, with key phrases appearing on screen.
* **Audio:** The speaker's conversational voice is accompanied by upbeat background music, setting a positive tone.
* **Objective Flags:** [Clarity] Visual-Verbal Synergy

**Atmosphere & Impact:**
The visuals continue to reinforce the spoken message, while the music introduces an uplifting energy. The overall tone aims to build credibility and interest.

#### SCENE 3: Explanation/Concept Drop (18.2s - 28.8s)

> The first secret is understanding your audience's attention patterns. Most creators make this critical mistake in the first 15 seconds.

* **Visuals:** Footage is shown while the narration continues off-screen, with key points displayed as text.
* **Audio:** The voiceover maintains a conversational tone over background music with an increased tempo and energy.
* **Objective Flags:** [Clarity] Visual-Verbal Synergy, [Pacing] Disengaged B-Roll

**Atmosphere & Impact:** 
While the visuals become detached from the speaker, the on-screen text ensures the core message remains clear. The quicker music hints at rising intensity as the first "secret" is revealed.

---

### **Actionable Summary of Findings**

✅ **(0.0s) [Clarity] Transcript & On-Screen Text Match:** Everything spoken is mirrored on screen.
✅ **(8.5s) [Clarity] Transcript & On-Screen Text Match:** Everything spoken is mirrored on screen. 
✅ **(18.2s) [Clarity] Transcript & On-Screen Text Match:** Everything spoken is mirrored on screen.
⚠️ **(18.2s) [Pacing] Disengaged B-Roll:** A long static B-Roll segment with voiceover.`;

// Additional real Bedrock analysis with different format variations
const ADDITIONAL_REAL_MARKDOWN = `# Video Performance Analysis

**Video Title:** "3 Secrets to 400% More Views"

## Analysis at a Glance

| Metric | Value |
| :--- | :--- |
| Total Scenes | 3 |
| Avg. Scene Duration | 9.6 seconds |  
| Transcript & On-Screen Text Matches | 4 |
| Jargon Detections | 0 |
| Rambling Detections | 0 |

---

### **Chronological Scene Analysis**  

---

#### SCENE 1: Hook Setup (0s - 8.5s)

> Welcome to my channel! Are you struggling with low video engagement? Today I'm going to show you the three secrets that increased my views by 400%.

* **Visuals:** A person is shown speaking directly to the viewer, with key phrases like "3 SECRETS" and "400% MORE VIEWS" appearing on screen.
* **Audio:** Only the speaker's voice is heard, delivered with emphasis and force. The silence around it sharpens focus on the words.
* **Objective Flags:** [Clarity] Visual-Verbal Synergy

**Atmosphere & Impact:**  
The visuals, forceful vocal delivery, and on-screen text combine to create an attention-grabbing opening hook that teases the core premise.

---

#### SCENE 2: Credibility Signal (8.5s - 18.2s)

> As a content creator with over 5 years of experience and 2 million subscribers, I've tested every strategy in the book.  

* **Visuals:** The speaker continues in a static talking head shot, with their credentials "5 YEARS EXPERIENCE" and "2M SUBSCRIBERS" displayed.
* **Audio:** Upbeat background music enters, complementing the more conversational speaking tone.  
* **Objective Flags:** [Pacing] Pattern Interrupt, [Clarity] Transcript & On-Screen Text Match

**Atmosphere & Impact:**
The change to a musical backdrop signals a transition, while the on-screen text reinforces the speaker's authority on the subject matter.

---  

#### SCENE 3: Explanation/Concept Drop (18.2s - 28.8s)

> The first secret is understanding your audience's attention patterns. Most creators make this critical mistake in the first 15 seconds.

* **Visuals:** The camera cuts to b-roll footage with motion graphics visualizing key terms like "SECRET #1", "ATTENTION PATTERNS", and "FIRST 15 SECONDS".
* **Audio:** The music energizes with a quicker tempo and uplifting melody as the speaker's intensity increases.
* **Objective Flags:** [Audio] Musical Mood Shift, [Clarity] Transcript & On-Screen Text Match  

**Atmosphere & Impact:**
Visual, sonic, and rhetorical elements dramatically escalate in this section, generating a sense of mounting excitement and importance around the first "secret" being revealed.

---

### **Actionable Summary of Findings**

* **(0s) [Clarity] Transcript & On-Screen Text Match:** Key hook phrases like "3 SECRETS" and "400% MORE VIEWS" reinforce the spoken message.
* **(8.5s) [Pacing] Pattern Interrupt:** Music enters, shifting from dialogue-only to complement the speaker.
* **(8.5s) [Clarity] Transcript & On-Screen Text Match:** Credentials "5 YEARS EXPERIENCE" and "2M SUBSCRIBERS" bolster authority.
* **(18.2s) [Audio] Musical Mood Shift:** Energetic musical buildup supports the reveal of "SECRET #1".  
* **(18.2s) [Clarity] Transcript & On-Screen Text Match:** Terms like "ATTENTION PATTERNS" and "FIRST 15 SECONDS" visualize key points.`;

describe('BedrockMarkdownParser', () => {
  describe('parseAnalysis', () => {
    it('should parse real Bedrock markdown correctly', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      expect(isAnalysisError(result)).toBe(false);
      
      if (!isAnalysisError(result)) {
        expect(result.title).toBe('[Video Title Not Provided]');
        expect(result.metrics.totalScenes).toBe(3);
        expect(result.metrics.avgSceneDuration).toBe(9.6);
        expect(result.metrics.textMatches).toBe(3);
        expect(result.metrics.jargonDetections).toBe(0);
        expect(result.metrics.ramblingDetections).toBe(0);
        expect(result.scenes).toHaveLength(3);
        expect(result.flags).toHaveLength(4);
      }
    });

    it('should handle empty markdown', () => {
      const result = BedrockMarkdownParser.parseAnalysis('');
      
      expect(isAnalysisError(result)).toBe(true);
      if (isAnalysisError(result)) {
        expect(result.type).toBe('no_data');
      }
    });

    it('should handle null/undefined input', () => {
      const result1 = BedrockMarkdownParser.parseAnalysis(null as any);
      const result2 = BedrockMarkdownParser.parseAnalysis(undefined as any);
      
      expect(isAnalysisError(result1)).toBe(true);
      expect(isAnalysisError(result2)).toBe(true);
    });

    it('should handle malformed markdown gracefully', () => {
      const malformedMarkdown = 'This is not valid Bedrock markdown';
      const result = BedrockMarkdownParser.parseAnalysis(malformedMarkdown);
      
      expect(isAnalysisError(result)).toBe(false);
      if (!isAnalysisError(result)) {
        expect(result.title).toBe('Video Analysis');
        expect(result.scenes).toHaveLength(0);
        expect(result.flags).toHaveLength(0);
      }
    });
  });

  describe('extractScenes', () => {
    it('should extract all scenes with correct data', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      if (!isAnalysisError(result)) {
        const scenes = result.scenes;
        
        expect(scenes).toHaveLength(3);
        
        // Test first scene
        expect(scenes[0].sceneId).toBe(1);
        expect(scenes[0].title).toBe('Hook Setup');
        expect(scenes[0].startTime).toBe(0.0);
        expect(scenes[0].endTime).toBe(8.5);
        expect(scenes[0].narrativeBeat).toContain('Welcome to my channel!');
        
        // Test second scene
        expect(scenes[1].sceneId).toBe(2);
        expect(scenes[1].title).toBe('Call to Action (CTA)');
        expect(scenes[1].startTime).toBe(8.5);
        expect(scenes[1].endTime).toBe(18.2);
        
        // Test third scene
        expect(scenes[2].sceneId).toBe(3);
        expect(scenes[2].title).toBe('Explanation/Concept Drop');
        expect(scenes[2].startTime).toBe(18.2);
        expect(scenes[2].endTime).toBe(28.8);
      }
    });

    it('should sort scenes by sceneId', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      if (!isAnalysisError(result)) {
        const scenes = result.scenes;
        for (let i = 1; i < scenes.length; i++) {
          expect(scenes[i].sceneId).toBeGreaterThan(scenes[i - 1].sceneId);
        }
      }
    });
  });

  describe('extractFlags', () => {
    it('should extract all analytical flags', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      if (!isAnalysisError(result)) {
        const flags = result.flags;
        
        expect(flags).toHaveLength(4);
        
        // Test success flags
        const successFlags = flags.filter(f => f.type === 'success');
        expect(successFlags).toHaveLength(3);
        
        // Test warning flags
        const warningFlags = flags.filter(f => f.type === 'warning');
        expect(warningFlags).toHaveLength(1);
        
        // Test specific flag
        expect(flags[0].timestamp).toBe(0.0);
        expect(flags[0].category).toBe('Clarity');
        expect(flags[0].type).toBe('success');
        expect(flags[0].title).toBe('Transcript & On-Screen Text Match');
      }
    });

    it('should sort flags by timestamp', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      if (!isAnalysisError(result)) {
        const flags = result.flags;
        for (let i = 1; i < flags.length; i++) {
          expect(flags[i].timestamp).toBeGreaterThanOrEqual(flags[i - 1].timestamp);
        }
      }
    });
  });

  describe('extractMetrics', () => {
    it('should extract performance metrics correctly', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      if (!isAnalysisError(result)) {
        const metrics = result.metrics;
        
        expect(metrics.totalScenes).toBe(3);
        expect(metrics.avgSceneDuration).toBe(9.6);
        expect(metrics.textMatches).toBe(3);
        expect(metrics.jargonDetections).toBe(0);
        expect(metrics.ramblingDetections).toBe(0);
      }
    });

    it('should handle missing metrics gracefully', () => {
      const partialMarkdown = '# Video Analysis\n\n| Total Scenes | 2 |';
      const result = BedrockMarkdownParser.parseAnalysis(partialMarkdown);
      
      if (!isAnalysisError(result)) {
        expect(result.metrics.totalScenes).toBe(2);
        expect(result.metrics.avgSceneDuration).toBe(0);
        expect(result.metrics.textMatches).toBe(0);
      }
    });
  });

  describe('utility functions', () => {
    it('should extract timestamps correctly', () => {
      const timestamps = BedrockMarkdownParser.extractTimestamps(REAL_BEDROCK_MARKDOWN);
      
      expect(timestamps).toContain(0.0);
      expect(timestamps).toContain(8.5);
      expect(timestamps).toContain(18.2);
      expect(timestamps).toContain(28.8);
      
      // Should be sorted
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i]).toBeGreaterThanOrEqual(timestamps[i - 1]);
      }
    });

    it('should find scene at timestamp', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      if (!isAnalysisError(result)) {
        const scene = BedrockMarkdownParser.getSceneAtTimestamp(result.scenes, 5.0);
        expect(scene?.sceneId).toBe(1);
        
        const scene2 = BedrockMarkdownParser.getSceneAtTimestamp(result.scenes, 15.0);
        expect(scene2?.sceneId).toBe(2);
        
        const noScene = BedrockMarkdownParser.getSceneAtTimestamp(result.scenes, 50.0);
        expect(noScene).toBeNull();
      }
    });

    it('should find flags near timestamp', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      if (!isAnalysisError(result)) {
        const flags = BedrockMarkdownParser.getFlagsNearTimestamp(result.flags, 18.2, 0.1);
        expect(flags).toHaveLength(2); // Two flags at 18.2s
        
        const noFlags = BedrockMarkdownParser.getFlagsNearTimestamp(result.flags, 50.0);
        expect(noFlags).toHaveLength(0);
      }
    });

    it('should validate parsed analysis', () => {
      const result = BedrockMarkdownParser.parseAnalysis(REAL_BEDROCK_MARKDOWN);
      
      if (!isAnalysisError(result)) {
        expect(BedrockMarkdownParser.validateParsedAnalysis(result)).toBe(true);
      }
      
      const invalidAnalysis = { title: 123 } as any;
      expect(BedrockMarkdownParser.validateParsedAnalysis(invalidAnalysis)).toBe(false);
    });

    it('should create fallback analysis', () => {
      const fallback = BedrockMarkdownParser.createFallbackAnalysis('Some content');
      
      expect(fallback.title).toBe('Analysis (Partial)');
      expect(fallback.scenes).toHaveLength(0);
      expect(fallback.flags).toHaveLength(0);
      expect(fallback.summary).toBe('Some content');
    });
  });

  describe('parseBedrockAnalysis utility function', () => {
    it('should work as a standalone function', () => {
      const result = parseBedrockAnalysis(REAL_BEDROCK_MARKDOWN);
      
      expect(isAnalysisError(result)).toBe(false);
      if (!isAnalysisError(result)) {
        expect(result.scenes).toHaveLength(3);
      }
    });
  });

  describe('isAnalysisError utility function', () => {
    it('should correctly identify error states', () => {
      const error = { type: 'parsing_error', message: 'Test error' } as const;
      const success: ParsedBedrockAnalysis = { 
        title: 'Test', 
        metrics: {
          totalScenes: 0,
          avgSceneDuration: 0,
          textMatches: 0,
          jargonDetections: 0,
          ramblingDetections: 0
        }, 
        scenes: [], 
        flags: [], 
        summary: '' 
      };
      
      expect(isAnalysisError(error)).toBe(true);
      expect(isAnalysisError(success)).toBe(false);
    });
  });

  describe('additional format variations', () => {
    it('should parse additional real Bedrock markdown format', () => {
      const result = BedrockMarkdownParser.parseAnalysis(ADDITIONAL_REAL_MARKDOWN);
      
      expect(isAnalysisError(result)).toBe(false);
      
      if (!isAnalysisError(result)) {
        expect(result.title).toBe('3 Secrets to 400% More Views');
        expect(result.metrics.totalScenes).toBe(3);
        expect(result.metrics.avgSceneDuration).toBe(9.6);
        expect(result.metrics.textMatches).toBe(4);
        expect(result.scenes).toHaveLength(3);
        expect(result.flags).toHaveLength(5);
        
        // Test scene parsing with different timestamp format (0s instead of 0.0s)
        expect(result.scenes[0].startTime).toBe(0);
        expect(result.scenes[0].endTime).toBe(8.5);
        expect(result.scenes[0].title).toBe('Hook Setup');
        
        // Test flags parsing from summary section
        expect(result.flags[0].timestamp).toBe(0);
        expect(result.flags[0].category).toBe('Clarity');
        expect(result.flags[0].type).toBe('success');
      }
    });

    it('should handle different timestamp formats', () => {
      const mixedTimestampMarkdown = `# Video Performance Analysis

**Video Title:** "Mixed Timestamps Test"

#### SCENE 1: Test Scene (0s - 10.5s)

> Test content

* **Visuals:** Test visuals
* **Audio:** Test audio  
* **Objective Flags:** [Test] Test Flag

**Atmosphere & Impact:**
Test atmosphere

### **Actionable Summary of Findings**

✅ **(5.0s) [Test] Mixed Format:** Test flag with decimal timestamp.
⚠️ **(10s) [Test] Integer Format:** Test flag with integer timestamp.`;

      const result = BedrockMarkdownParser.parseAnalysis(mixedTimestampMarkdown);
      
      expect(isAnalysisError(result)).toBe(false);
      
      if (!isAnalysisError(result)) {
        expect(result.scenes).toHaveLength(1);
        expect(result.scenes[0].startTime).toBe(0);
        expect(result.scenes[0].endTime).toBe(10.5);
        
        expect(result.flags).toHaveLength(2);
        expect(result.flags[0].timestamp).toBe(5.0);
        expect(result.flags[1].timestamp).toBe(10);
      }
    });

    it('should handle malformed scene headers gracefully', () => {
      const malformedMarkdown = `# Video Performance Analysis

**Video Title:** "Malformed Test"

#### SCENE 1: Missing Timestamps

> Test content without proper header

#### SCENE 2: Bad Format (not-a-number - 10s)

> Another test

#### SCENE 3: Good Format (5.0s - 15.0s)

> Proper scene

* **Visuals:** Test
* **Audio:** Test
* **Objective Flags:** Test

**Atmosphere & Impact:**
Test`;

      const result = BedrockMarkdownParser.parseAnalysis(malformedMarkdown);
      
      expect(isAnalysisError(result)).toBe(false);
      
      if (!isAnalysisError(result)) {
        // Should only parse the properly formatted scene
        expect(result.scenes).toHaveLength(1);
        expect(result.scenes[0].sceneId).toBe(3);
        expect(result.scenes[0].startTime).toBe(5.0);
        expect(result.scenes[0].endTime).toBe(15.0);
      }
    });
  });
});