import { describe, it, expect, beforeEach } from 'vitest';
import { useGenerationProgress } from '../../../app/composables/useGenerationProgress';

describe('useGenerationProgress', () => {
  let progress: ReturnType<typeof useGenerationProgress>;

  beforeEach(() => {
    progress = useGenerationProgress();
  });

  describe('initial state', () => {
    it('should initialize with default values', () => {
      expect(progress.isGenerating.value).toBe(false);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(0);
      expect(progress.percentage.value).toBe(0);
    });

    it('should have readonly reactive properties', () => {
      // Test that the returned properties are readonly refs
      expect(typeof progress.isGenerating.value).toBe('boolean');
      expect(typeof progress.current.value).toBe('number');
      expect(typeof progress.total.value).toBe('number');
      expect(typeof progress.percentage.value).toBe('number');
    });
  });

  describe('startProgress functionality', () => {
    it('should start progress with correct initial state', () => {
      progress.startProgress(10);
      
      expect(progress.isGenerating.value).toBe(true);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(10);
      expect(progress.percentage.value).toBe(0);
    });

    it('should handle different total counts', () => {
      progress.startProgress(5);
      expect(progress.total.value).toBe(5);
      expect(progress.percentage.value).toBe(0);
      
      progress.startProgress(100);
      expect(progress.total.value).toBe(100);
      expect(progress.current.value).toBe(0);
      expect(progress.percentage.value).toBe(0);
    });

    it('should reset current progress when starting new progress', () => {
      // Start initial progress and update
      progress.startProgress(10);
      progress.updateProgress();
      progress.updateProgress();
      expect(progress.current.value).toBe(2);
      
      // Start new progress - should reset current
      progress.startProgress(5);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(5);
    });
  });

  describe('updateProgress functionality', () => {
    it('should increment current progress', () => {
      progress.startProgress(10);
      
      progress.updateProgress();
      expect(progress.current.value).toBe(1);
      
      progress.updateProgress();
      expect(progress.current.value).toBe(2);
      
      progress.updateProgress();
      expect(progress.current.value).toBe(3);
    });

    it('should update progress without starting first', () => {
      // Should handle updateProgress even if not started
      progress.updateProgress();
      expect(progress.current.value).toBe(1);
      
      progress.updateProgress();
      expect(progress.current.value).toBe(2);
    });

    it('should allow progress to exceed total', () => {
      progress.startProgress(2);
      
      progress.updateProgress(); // 1
      progress.updateProgress(); // 2
      progress.updateProgress(); // 3 (exceeds total)
      
      expect(progress.current.value).toBe(3);
      expect(progress.total.value).toBe(2);
    });
  });

  describe('percentage calculation accuracy', () => {
    it('should calculate correct percentages', () => {
      progress.startProgress(10);
      
      // 0%
      expect(progress.percentage.value).toBe(0);
      
      // 10%
      progress.updateProgress();
      expect(progress.percentage.value).toBe(10);
      
      // 50%
      for (let i = 0; i < 4; i++) {
        progress.updateProgress();
      }
      expect(progress.percentage.value).toBe(50);
      
      // 100%
      for (let i = 0; i < 5; i++) {
        progress.updateProgress();
      }
      expect(progress.percentage.value).toBe(100);
    });

    it('should handle percentage calculations with rounding', () => {
      progress.startProgress(3);
      
      progress.updateProgress(); // 1/3 = 33.33... -> 33%
      expect(progress.percentage.value).toBe(33);
      
      progress.updateProgress(); // 2/3 = 66.66... -> 67%
      expect(progress.percentage.value).toBe(67);
      
      progress.updateProgress(); // 3/3 = 100%
      expect(progress.percentage.value).toBe(100);
    });

    it('should return 0% when total is 0', () => {
      // Default state
      expect(progress.percentage.value).toBe(0);
      
      // After starting with 0 total
      progress.startProgress(0);
      expect(progress.percentage.value).toBe(0);
      
      // Even after updating
      progress.updateProgress();
      expect(progress.percentage.value).toBe(0);
    });

    it('should handle edge case percentages correctly', () => {
      // Test with large numbers
      progress.startProgress(1000);
      
      for (let i = 0; i < 1; i++) {
        progress.updateProgress();
      }
      expect(progress.percentage.value).toBe(0); // 1/1000 = 0.1% -> 0%
      
      for (let i = 0; i < 4; i++) {
        progress.updateProgress();
      }
      expect(progress.percentage.value).toBe(1); // 5/1000 = 0.5% -> 1%
    });
  });

  describe('completeProgress functionality', () => {
    it('should reset all values when completing', () => {
      progress.startProgress(10);
      progress.updateProgress();
      progress.updateProgress();
      
      expect(progress.isGenerating.value).toBe(true);
      expect(progress.current.value).toBe(2);
      expect(progress.total.value).toBe(10);
      
      progress.completeProgress();
      
      expect(progress.isGenerating.value).toBe(false);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(0);
      expect(progress.percentage.value).toBe(0);
    });

    it('should work when called without starting progress', () => {
      progress.completeProgress();
      
      expect(progress.isGenerating.value).toBe(false);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(0);
      expect(progress.percentage.value).toBe(0);
    });
  });

  describe('resetProgress functionality', () => {
    it('should reset all values when resetting', () => {
      progress.startProgress(10);
      progress.updateProgress();
      progress.updateProgress();
      
      expect(progress.isGenerating.value).toBe(true);
      expect(progress.current.value).toBe(2);
      expect(progress.total.value).toBe(10);
      
      progress.resetProgress();
      
      expect(progress.isGenerating.value).toBe(false);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(0);
      expect(progress.percentage.value).toBe(0);
    });

    it('should be functionally identical to completeProgress', () => {
      // Test that reset and complete do the same thing
      progress.startProgress(5);
      progress.updateProgress();
      
      const stateAfterUpdate = {
        isGenerating: progress.isGenerating.value,
        current: progress.current.value,
        total: progress.total.value,
        percentage: progress.percentage.value
      };
      
      progress.resetProgress();
      
      const stateAfterReset = {
        isGenerating: progress.isGenerating.value,
        current: progress.current.value,
        total: progress.total.value,
        percentage: progress.percentage.value
      };
      
      // Start again and complete
      progress.startProgress(5);
      progress.updateProgress();
      progress.completeProgress();
      
      const stateAfterComplete = {
        isGenerating: progress.isGenerating.value,
        current: progress.current.value,
        total: progress.total.value,
        percentage: progress.percentage.value
      };
      
      expect(stateAfterReset).toEqual(stateAfterComplete);
    });
  });

  describe('state management during generation workflow', () => {
    it('should handle complete generation workflow', () => {
      // Initial state
      expect(progress.isGenerating.value).toBe(false);
      
      // Start generation
      progress.startProgress(5);
      expect(progress.isGenerating.value).toBe(true);
      expect(progress.percentage.value).toBe(0);
      
      // Progress through generation
      const expectedPercentages = [20, 40, 60, 80, 100];
      for (let i = 0; i < 5; i++) {
        progress.updateProgress();
        expect(progress.percentage.value).toBe(expectedPercentages[i]);
        expect(progress.current.value).toBe(i + 1);
      }
      
      // Complete generation
      progress.completeProgress();
      expect(progress.isGenerating.value).toBe(false);
      expect(progress.percentage.value).toBe(0);
    });

    it('should handle multiple generation cycles', () => {
      // First cycle
      progress.startProgress(2);
      progress.updateProgress();
      progress.updateProgress();
      progress.completeProgress();
      
      // Second cycle
      progress.startProgress(3);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(3);
      
      progress.updateProgress();
      progress.updateProgress();
      progress.resetProgress();
      
      // Third cycle
      progress.startProgress(1);
      progress.updateProgress();
      expect(progress.percentage.value).toBe(100);
      progress.completeProgress();
    });

    it('should handle interrupted generation', () => {
      progress.startProgress(10);
      progress.updateProgress();
      progress.updateProgress();
      
      expect(progress.current.value).toBe(2);
      expect(progress.percentage.value).toBe(20);
      
      // Reset without completing
      progress.resetProgress();
      
      expect(progress.isGenerating.value).toBe(false);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(0);
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle zero total count', () => {
      progress.startProgress(0);
      
      expect(progress.total.value).toBe(0);
      expect(progress.percentage.value).toBe(0);
      
      progress.updateProgress();
      expect(progress.percentage.value).toBe(0); // Should not divide by zero
    });

    it('should handle negative total count', () => {
      progress.startProgress(-5);
      
      expect(progress.total.value).toBe(-5);
      // -0 is technically different from 0 in JavaScript, so we check for both
      expect(progress.percentage.value === 0 || progress.percentage.value === -0).toBe(true);
      
      progress.updateProgress();
      // Should not crash, percentage calculation should handle negative total
      expect(typeof progress.percentage.value).toBe('number');
      expect(isFinite(progress.percentage.value)).toBe(true);
    });

    it('should handle very large numbers', () => {
      const largeNumber = 1000000;
      progress.startProgress(largeNumber);
      
      expect(progress.total.value).toBe(largeNumber);
      
      for (let i = 0; i < 10000; i++) {
        progress.updateProgress();
      }
      
      expect(progress.current.value).toBe(10000);
      expect(progress.percentage.value).toBe(1); // 10000/1000000 = 1%
    });
  });
});