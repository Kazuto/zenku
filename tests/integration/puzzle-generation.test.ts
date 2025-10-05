import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSudokuGenerator } from '../../app/composables/useSudokuGenerator';
import { useSettings } from '../../app/composables/useSettings';
import { useGenerationProgress } from '../../app/composables/useGenerationProgress';
import type { DifficultyLevel, PuzzleType, SudokuPuzzle, SamuraiSudokuPuzzle } from '../../shared/types/sudoku';

describe('Puzzle Generation Integration Tests', () => {
  let generator: ReturnType<typeof useSudokuGenerator>;
  let settings: ReturnType<typeof useSettings>;
  let progress: ReturnType<typeof useGenerationProgress>;

  beforeEach(() => {
    generator = useSudokuGenerator();
    settings = useSettings();
    progress = useGenerationProgress();
  });

  describe('End-to-End Puzzle Generation Workflow', () => {
    it('should complete full workflow from settings to generated puzzles for regular Sudoku', async () => {
      // Step 1: Configure settings
      settings.difficulty.value = 'medium';
      settings.puzzleCount.value = 3;
      settings.puzzleType.value = 'regular';

      // Step 2: Start progress tracking
      progress.startProgress(settings.puzzleCount.value);
      expect(progress.isGenerating.value).toBe(true);
      expect(progress.total.value).toBe(3);
      expect(progress.current.value).toBe(0);

      // Step 3: Generate puzzles with progress tracking
      const progressCallback = () => {
        progress.updateProgress();
      };

      const puzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        progressCallback,
        settings.puzzleType.value
      );

      // Step 4: Verify generation results
      expect(puzzles).toHaveLength(3);
      expect(progress.current.value).toBe(3);
      expect(progress.percentage.value).toBe(100);

      // Step 5: Validate puzzle structure and content
      puzzles.forEach((puzzle, index) => {
        expect(puzzle.id).toBe(index + 1);
        expect(puzzle.type).toBe('regular');
        
        const regularPuzzle = puzzle as SudokuPuzzle;
        expect(regularPuzzle.puzzle).toHaveLength(81);
        expect(regularPuzzle.solution).toHaveLength(81);
        
        // Verify clue count matches difficulty setting
        const clueCount = regularPuzzle.puzzle.filter(cell => cell !== 0).length;
        expect(clueCount).toBe(settings.currentClues.value);
        
        // Verify solution is valid
        expect(generator.isValidSolution(regularPuzzle.solution)).toBe(true);
        
        // Verify puzzle preserves solution structure
        for (let i = 0; i < 81; i++) {
          if (regularPuzzle.puzzle[i] !== 0) {
            expect(regularPuzzle.puzzle[i]).toBe(regularPuzzle.solution[i]);
          }
        }
      });

      // Step 6: Complete progress tracking
      progress.completeProgress();
      expect(progress.isGenerating.value).toBe(false);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(0);
    });

    it('should complete full workflow for Samurai Sudoku generation', async () => {
      // Step 1: Configure settings for Samurai
      settings.difficulty.value = 'easy';
      settings.puzzleCount.value = 2;
      settings.puzzleType.value = 'samurai';

      // Verify auto-adjustment of puzzles per page
      expect(settings.puzzlesPerPage.value).toBe(1);

      // Step 2: Start progress tracking
      progress.startProgress(settings.puzzleCount.value);

      // Step 3: Generate Samurai puzzles
      const progressCallback = () => {
        progress.updateProgress();
      };

      const puzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        progressCallback,
        settings.puzzleType.value
      );

      // Step 4: Verify generation results
      expect(puzzles).toHaveLength(2);
      expect(progress.current.value).toBe(2);
      expect(progress.percentage.value).toBe(100);

      // Step 5: Validate Samurai puzzle structure
      puzzles.forEach((puzzle, index) => {
        expect(puzzle.id).toBe(index + 1);
        expect(puzzle.type).toBe('samurai');
        
        const samuraiPuzzle = puzzle as SamuraiSudokuPuzzle;
        expect(samuraiPuzzle.puzzle).toHaveLength(5);
        expect(samuraiPuzzle.solution).toHaveLength(5);
        
        // Each grid should have 81 cells
        samuraiPuzzle.puzzle.forEach(grid => {
          expect(grid).toHaveLength(81);
        });
        
        samuraiPuzzle.solution.forEach(grid => {
          expect(grid).toHaveLength(81);
        });
        
        // Verify total clue count is approximately correct
        const totalClues = samuraiPuzzle.puzzle.reduce(
          (sum, grid) => sum + grid.filter(cell => cell !== 0).length,
          0
        );
        expect(totalClues).toBeGreaterThanOrEqual(settings.currentClues.value - 10);
        expect(totalClues).toBeLessThanOrEqual(settings.currentClues.value + 10);
        
        // Verify overlap consistency
        expect(generator.validateOverlapConsistency(samuraiPuzzle.solution)).toBe(true);
      });

      // Step 6: Complete progress tracking
      progress.completeProgress();
      expect(progress.isGenerating.value).toBe(false);
    });

    it('should handle state management during multi-puzzle generation', async () => {
      // Test state consistency during generation process
      settings.difficulty.value = 'hard';
      settings.puzzleCount.value = 5;
      settings.puzzleType.value = 'regular';

      let progressUpdates = 0;
      const progressCallback = () => {
        progressUpdates++;
        progress.updateProgress(); // Actually update the progress composable
      };

      progress.startProgress(settings.puzzleCount.value);
      expect(progress.isGenerating.value).toBe(true);
      expect(progress.total.value).toBe(5);
      expect(progress.current.value).toBe(0);

      const puzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        progressCallback,
        settings.puzzleType.value
      );

      // Verify all progress updates occurred
      expect(progressUpdates).toBe(5);
      expect(puzzles).toHaveLength(5);

      // Verify puzzle IDs are sequential and consistent
      puzzles.forEach((puzzle, index) => {
        expect(puzzle.id).toBe(index + 1);
        expect(puzzle.type).toBe('regular');
      });

      // Verify generator state is consistent
      expect(generator.puzzles.value).toEqual(puzzles);
      expect(generator.puzzles.value).toHaveLength(5);

      // Verify progress state after generation
      expect(progress.current.value).toBe(5);
      expect(progress.total.value).toBe(5);
      expect(progress.percentage.value).toBe(100);

      progress.completeProgress();
      expect(progress.isGenerating.value).toBe(false);
    });

    it('should switch between regular and Samurai puzzle types correctly', async () => {
      // Start with regular puzzles
      settings.difficulty.value = 'medium';
      settings.puzzleCount.value = 2;
      settings.puzzleType.value = 'regular';

      // Generate regular puzzles
      const regularPuzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        undefined,
        settings.puzzleType.value
      );

      expect(regularPuzzles).toHaveLength(2);
      expect(regularPuzzles[0].type).toBe('regular');
      expect((regularPuzzles[0] as SudokuPuzzle).puzzle).toHaveLength(81);

      // Switch to Samurai puzzles
      settings.puzzleType.value = 'samurai';
      expect(settings.puzzlesPerPage.value).toBe(1); // Auto-adjusted

      // Generate Samurai puzzles
      const samuraiPuzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        undefined,
        settings.puzzleType.value
      );

      expect(samuraiPuzzles).toHaveLength(2);
      expect(samuraiPuzzles[0].type).toBe('samurai');
      expect((samuraiPuzzles[0] as SamuraiSudokuPuzzle).puzzle).toHaveLength(5);

      // Verify state was properly cleared between generations
      expect(generator.puzzles.value).toEqual(samuraiPuzzles);
      expect(generator.puzzles.value).not.toEqual(regularPuzzles);

      // Switch back to regular
      settings.puzzleType.value = 'regular';
      
      const regularPuzzles2 = await generator.generatePuzzles(
        1,
        settings.currentClues.value,
        undefined,
        settings.puzzleType.value
      );

      expect(regularPuzzles2).toHaveLength(1);
      expect(regularPuzzles2[0].type).toBe('regular');
      expect(generator.puzzles.value).toEqual(regularPuzzles2);
    });

    it('should handle different difficulty levels correctly', async () => {
      const difficulties: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
      const expectedClues = [26, 23, 20, 17];

      for (let i = 0; i < difficulties.length; i++) {
        const difficulty = difficulties[i];
        const expectedClueCount = expectedClues[i];

        settings.difficulty.value = difficulty;
        settings.puzzleCount.value = 1;
        settings.puzzleType.value = 'regular';

        expect(settings.currentClues.value).toBe(expectedClueCount);

        const puzzles = await generator.generatePuzzles(
          1,
          settings.currentClues.value,
          undefined,
          'regular'
        );

        expect(puzzles).toHaveLength(1);
        
        const puzzle = puzzles[0] as SudokuPuzzle;
        const actualClues = puzzle.puzzle.filter(cell => cell !== 0).length;
        expect(actualClues).toBe(expectedClueCount);
      }
    });

    it('should handle error scenarios gracefully', async () => {
      // Test with zero puzzle count
      settings.puzzleCount.value = 0;
      
      const emptyPuzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value
      );
      
      expect(emptyPuzzles).toHaveLength(0);
      expect(generator.puzzles.value).toHaveLength(0);

      // Test with invalid clue count (should not crash)
      settings.puzzleCount.value = 1;
      
      const puzzlesWithInvalidClues = await generator.generatePuzzles(
        1,
        -5, // Invalid clue count
        undefined,
        'regular'
      );
      
      expect(puzzlesWithInvalidClues).toHaveLength(1);
      expect(puzzlesWithInvalidClues[0].type).toBe('regular');

      // Test progress reset after error
      progress.startProgress(5);
      expect(progress.isGenerating.value).toBe(true);
      
      progress.resetProgress();
      expect(progress.isGenerating.value).toBe(false);
      expect(progress.current.value).toBe(0);
      expect(progress.total.value).toBe(0);
    });

    it('should maintain puzzle statistics accuracy during workflow', async () => {
      // Generate mixed puzzle types and verify stats
      settings.difficulty.value = 'medium';
      settings.puzzleCount.value = 3;
      settings.puzzleType.value = 'regular';

      await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        undefined,
        settings.puzzleType.value
      );

      const stats = generator.getPuzzleStats();
      expect(stats).not.toBeNull();
      expect(stats!.totalPuzzles).toBe(3);
      expect(stats!.averageClues).toBe(23); // Medium difficulty
      expect(new Date(stats!.createdAt!)).toBeInstanceOf(Date);

      // Clear and generate different type
      generator.clearPuzzles();
      expect(generator.getPuzzleStats()).toBeNull();

      settings.puzzleType.value = 'samurai';
      await generator.generatePuzzles(
        2,
        settings.currentClues.value,
        undefined,
        settings.puzzleType.value
      );

      const samuraiStats = generator.getPuzzleStats();
      expect(samuraiStats).not.toBeNull();
      expect(samuraiStats!.totalPuzzles).toBe(2);
      expect(samuraiStats!.averageClues).toBeGreaterThan(100); // Samurai has more clues
    });
  });

  describe('Integration with Requirements', () => {
    it('should meet requirement 5.1: complete workflow without errors', async () => {
      // Test complete workflow from start to finish
      settings.difficulty.value = 'medium';
      settings.puzzleCount.value = 2;
      settings.puzzleType.value = 'regular';

      progress.startProgress(settings.puzzleCount.value);

      const puzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        () => progress.updateProgress(),
        settings.puzzleType.value
      );

      expect(puzzles).toHaveLength(2);
      expect(progress.percentage.value).toBe(100);
      
      progress.completeProgress();
      expect(progress.isGenerating.value).toBe(false);

      // Workflow completed without throwing errors
      expect(true).toBe(true);
    });

    it('should meet requirement 5.2: maintain proper state during puzzle type switching', async () => {
      // Test state management during type switching
      settings.puzzleType.value = 'regular';
      await generator.generatePuzzles(1, 20, undefined, 'regular');
      
      const regularPuzzles = [...generator.puzzles.value];
      expect(regularPuzzles[0].type).toBe('regular');

      settings.puzzleType.value = 'samurai';
      await generator.generatePuzzles(1, 100, undefined, 'samurai');
      
      const samuraiPuzzles = [...generator.puzzles.value];
      expect(samuraiPuzzles[0].type).toBe('samurai');
      expect(samuraiPuzzles).not.toEqual(regularPuzzles);
    });

    it('should meet requirement 5.4: handle errors and allow recovery', async () => {
      // Test error handling and recovery
      progress.startProgress(5);
      expect(progress.isGenerating.value).toBe(true);

      // Simulate interruption
      progress.resetProgress();
      expect(progress.isGenerating.value).toBe(false);

      // Should be able to start again after reset
      progress.startProgress(2);
      expect(progress.isGenerating.value).toBe(true);

      const puzzles = await generator.generatePuzzles(2, 20);
      expect(puzzles).toHaveLength(2);

      progress.completeProgress();
      expect(progress.isGenerating.value).toBe(false);
    });
  });
});