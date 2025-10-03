import { describe, it, expect, beforeEach } from 'vitest';
import { useSudokuGenerator } from '../../app/composables/useSudokuGenerator';
import { 
  countSamuraiClues,
  countClues,
  validateSamuraiPuzzle,
  validateSamuraiOverlaps,
  areSamuraiGridsComplete
} from '../utils/sudoku-test-utils';

describe('Samurai Puzzle Creation and Clue Distribution', () => {
  let generator: ReturnType<typeof useSudokuGenerator>;

  beforeEach(() => {
    generator = useSudokuGenerator();
  });

  describe('createSamuraiPuzzle', () => {
    it('should create puzzle with specified total clue count', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const targetClues = 100;
      
      const puzzle = generator.createSamuraiPuzzle(solution, targetClues);
      const actualClues = countSamuraiClues(puzzle);
      
      // Should be close to target (within reasonable range due to distribution)
      expect(actualClues).toBeGreaterThanOrEqual(targetClues - 10);
      expect(actualClues).toBeLessThanOrEqual(targetClues + 10);
    });

    it('should distribute clues approximately evenly across all 5 grids', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const targetClues = 125; // 25 clues per grid on average
      
      const puzzle = generator.createSamuraiPuzzle(solution, targetClues);
      const cluesPerGrid = puzzle.map(grid => countClues(grid));
      
      // Each grid should have roughly equal clues (within reasonable variance)
      const expectedPerGrid = Math.floor(targetClues / 5);
      cluesPerGrid.forEach(clueCount => {
        expect(clueCount).toBeGreaterThanOrEqual(expectedPerGrid - 5);
        expect(clueCount).toBeLessThanOrEqual(expectedPerGrid + 5);
      });
    });

    it('should maintain overlap consistency after clue removal', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const puzzle = generator.createSamuraiPuzzle(solution, 100);
      
      // Overlapping regions should still be consistent
      expect(validateSamuraiOverlaps(puzzle)).toBe(true);
    });

    it('should preserve solution validity structure', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const puzzle = generator.createSamuraiPuzzle(solution, 100);
      
      // Puzzle should maintain valid structure (no invalid placements)
      expect(validateSamuraiPuzzle(puzzle)).toBe(true);
    });

    it('should create different puzzles from same solution', () => {
      const { solution } = generator.generateSamuraiSudoku();
      
      const puzzle1 = generator.createSamuraiPuzzle(solution, 100);
      const puzzle2 = generator.createSamuraiPuzzle(solution, 100);
      
      // Puzzles should be different (different cells removed)
      let isDifferent = false;
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 81; j++) {
          if (puzzle1[i][j] !== puzzle2[i][j]) {
            isDifferent = true;
            break;
          }
        }
        if (isDifferent) break;
      }
      
      expect(isDifferent).toBe(true);
    });

    it('should handle edge case clue counts', () => {
      const { solution } = generator.generateSamuraiSudoku();
      
      // Very few clues
      const minPuzzle = generator.createSamuraiPuzzle(solution, 25); // 5 per grid
      expect(countSamuraiClues(minPuzzle)).toBeGreaterThanOrEqual(20);
      expect(countSamuraiClues(minPuzzle)).toBeLessThanOrEqual(30);
      
      // Many clues
      const maxPuzzle = generator.createSamuraiPuzzle(solution, 300); // 60 per grid
      expect(countSamuraiClues(maxPuzzle)).toBeGreaterThanOrEqual(290);
      expect(countSamuraiClues(maxPuzzle)).toBeLessThanOrEqual(310);
    });
  });

  describe('Clue Distribution Patterns', () => {
    it('should distribute clues evenly for easy difficulty (high clue count)', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const easyClues = 200; // Easy difficulty
      
      const puzzle = generator.createSamuraiPuzzle(solution, easyClues);
      const cluesPerGrid = puzzle.map(grid => countClues(grid));
      
      // For easy puzzles, each grid should have substantial clues
      cluesPerGrid.forEach(clueCount => {
        expect(clueCount).toBeGreaterThanOrEqual(35); // At least 35 clues per grid
      });
    });

    it('should distribute clues evenly for medium difficulty', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const mediumClues = 150; // Medium difficulty
      
      const puzzle = generator.createSamuraiPuzzle(solution, mediumClues);
      const cluesPerGrid = puzzle.map(grid => countClues(grid));
      
      // For medium puzzles, balanced distribution
      const avgClues = mediumClues / 5;
      cluesPerGrid.forEach(clueCount => {
        expect(clueCount).toBeGreaterThanOrEqual(avgClues - 8);
        expect(clueCount).toBeLessThanOrEqual(avgClues + 8);
      });
    });

    it('should distribute clues evenly for hard difficulty (low clue count)', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const hardClues = 100; // Hard difficulty
      
      const puzzle = generator.createSamuraiPuzzle(solution, hardClues);
      const cluesPerGrid = puzzle.map(grid => countClues(grid));
      
      // For hard puzzles, fewer clues but still distributed
      cluesPerGrid.forEach(clueCount => {
        expect(clueCount).toBeGreaterThanOrEqual(15); // At least 15 clues per grid
        expect(clueCount).toBeLessThanOrEqual(25); // At most 25 clues per grid
      });
    });

    it('should maintain minimum viable clues per grid', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const minimalClues = 50; // Very challenging
      
      const puzzle = generator.createSamuraiPuzzle(solution, minimalClues);
      const cluesPerGrid = puzzle.map(grid => countClues(grid));
      
      // Even with minimal clues, each grid should have some
      cluesPerGrid.forEach(clueCount => {
        expect(clueCount).toBeGreaterThanOrEqual(5); // Minimum viable
      });
    });
  });

  describe('Overlap Constraint Preservation', () => {
    it('should not remove clues from overlapping regions inconsistently', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const puzzle = generator.createSamuraiPuzzle(solution, 100);
      
      // Check each overlap region for consistency
      const overlapRegions = [
        { grid1: 0, grid2: 2, region1: { startRow: 6, startCol: 6 }, region2: { startRow: 0, startCol: 0 } },
        { grid1: 1, grid2: 2, region1: { startRow: 6, startCol: 0 }, region2: { startRow: 0, startCol: 6 } },
        { grid1: 3, grid2: 2, region1: { startRow: 0, startCol: 6 }, region2: { startRow: 6, startCol: 0 } },
        { grid1: 4, grid2: 2, region1: { startRow: 0, startCol: 0 }, region2: { startRow: 6, startCol: 6 } }
      ];
      
      overlapRegions.forEach(overlap => {
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const pos1 = (overlap.region1.startRow + i) * 9 + (overlap.region1.startCol + j);
            const pos2 = (overlap.region2.startRow + i) * 9 + (overlap.region2.startCol + j);
            
            // If one cell is filled, the corresponding cell must also be filled
            const cell1 = puzzle[overlap.grid1][pos1];
            const cell2 = puzzle[overlap.grid2][pos2];
            
            if (cell1 !== 0 || cell2 !== 0) {
              expect(cell1).toBe(cell2);
            }
          }
        }
      });
    });

    it('should maintain overlap consistency throughout clue removal process', () => {
      const { solution } = generator.generateSamuraiSudoku();
      
      // Test multiple clue counts
      const clueCounts = [50, 100, 150, 200];
      
      clueCounts.forEach(clueCount => {
        const puzzle = generator.createSamuraiPuzzle(solution, clueCount);
        expect(validateSamuraiOverlaps(puzzle)).toBe(true);
      });
    });

    it('should preserve solution structure in overlapping regions', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const puzzle = generator.createSamuraiPuzzle(solution, 100);
      
      // Where puzzle has clues, they should match the solution
      for (let gridIndex = 0; gridIndex < 5; gridIndex++) {
        for (let cellIndex = 0; cellIndex < 81; cellIndex++) {
          if (puzzle[gridIndex][cellIndex] !== 0) {
            expect(puzzle[gridIndex][cellIndex]).toBe(solution[gridIndex][cellIndex]);
          }
        }
      }
    });
  });

  describe('Difficulty-Based Clue Distribution', () => {
    it('should handle expert difficulty clue distribution (17 clues per grid)', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const expertClues = 85; // 17 clues per grid (expert level)
      
      const puzzle = generator.createSamuraiPuzzle(solution, expertClues);
      const totalClues = countSamuraiClues(puzzle);
      
      expect(totalClues).toBeGreaterThanOrEqual(80);
      expect(totalClues).toBeLessThanOrEqual(90);
      
      // Each grid should have minimal but viable clues
      const cluesPerGrid = puzzle.map(grid => countClues(grid));
      cluesPerGrid.forEach(clueCount => {
        expect(clueCount).toBeGreaterThanOrEqual(12);
        expect(clueCount).toBeLessThanOrEqual(22);
      });
    });

    it('should handle easy difficulty clue distribution (30+ clues per grid)', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const easyClues = 175; // 35 clues per grid (easy level)
      
      const puzzle = generator.createSamuraiPuzzle(solution, easyClues);
      const totalClues = countSamuraiClues(puzzle);
      
      expect(totalClues).toBeGreaterThanOrEqual(165);
      expect(totalClues).toBeLessThanOrEqual(185);
      
      // Each grid should have plenty of clues
      const cluesPerGrid = puzzle.map(grid => countClues(grid));
      cluesPerGrid.forEach(clueCount => {
        expect(clueCount).toBeGreaterThanOrEqual(30);
      });
    });

    it('should maintain proportional distribution across difficulty levels', () => {
      const { solution } = generator.generateSamuraiSudoku();
      
      const difficulties = [
        { name: 'expert', clues: 85 },
        { name: 'hard', clues: 115 },
        { name: 'medium', clues: 145 },
        { name: 'easy', clues: 175 }
      ];
      
      difficulties.forEach(difficulty => {
        const puzzle = generator.createSamuraiPuzzle(solution, difficulty.clues);
        const cluesPerGrid = puzzle.map(grid => countClues(grid));
        
        // Standard deviation should be reasonable (not too uneven)
        const mean = cluesPerGrid.reduce((sum, count) => sum + count, 0) / 5;
        const variance = cluesPerGrid.reduce((sum, count) => sum + Math.pow(count - mean, 2), 0) / 5;
        const stdDev = Math.sqrt(variance);
        
        // Standard deviation should be less than 20% of mean
        expect(stdDev).toBeLessThan(mean * 0.2);
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle zero clue count gracefully', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const puzzle = generator.createSamuraiPuzzle(solution, 0);
      
      // Should create empty grids
      const totalClues = countSamuraiClues(puzzle);
      expect(totalClues).toBe(0);
      
      // All cells should be empty
      puzzle.forEach(grid => {
        grid.forEach(cell => {
          expect(cell).toBe(0);
        });
      });
    });

    it('should handle maximum clue count (complete grids)', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const puzzle = generator.createSamuraiPuzzle(solution, 405); // 81 * 5
      
      // Should preserve complete solution
      const totalClues = countSamuraiClues(puzzle);
      expect(totalClues).toBe(405);
      
      // Puzzle should match solution exactly
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 81; j++) {
          expect(puzzle[i][j]).toBe(solution[i][j]);
        }
      }
    });

    it('should handle invalid solution input gracefully', () => {
      // Test with invalid solution structures
      expect(() => {
        generator.createSamuraiPuzzle([], 100);
      }).not.toThrow();
      
      expect(() => {
        generator.createSamuraiPuzzle([[], [], [], [], []], 100);
      }).not.toThrow();
    });

    it('should maintain performance with various clue counts', () => {
      const { solution } = generator.generateSamuraiSudoku();
      const startTime = performance.now();
      
      // Test various clue counts
      const testCounts = [25, 50, 100, 150, 200, 300];
      
      testCounts.forEach(clueCount => {
        const puzzle = generator.createSamuraiPuzzle(solution, clueCount);
        expect(puzzle).toHaveLength(5);
        expect(validateSamuraiPuzzle(puzzle)).toBe(true);
      });
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      // Should complete quickly
      expect(totalTime).toBeLessThan(1000); // 1 second for all tests
    });
  });

  describe('Integration with Generation Workflow', () => {
    it('should work seamlessly with generateSamuraiSudoku output', () => {
      const result = generator.generateSamuraiSudoku();
      
      // Should be able to create puzzles from generated solutions
      const puzzle = generator.createSamuraiPuzzle(result.solution, 100);
      
      expect(validateSamuraiPuzzle(puzzle)).toBe(true);
      expect(countSamuraiClues(puzzle)).toBeGreaterThan(0);
    });

    it('should maintain consistency across multiple puzzle creations', () => {
      const { solution } = generator.generateSamuraiSudoku();
      
      // Create multiple puzzles with same clue count
      const puzzles = [];
      for (let i = 0; i < 5; i++) {
        puzzles.push(generator.createSamuraiPuzzle(solution, 100));
      }
      
      // All should be valid and have similar clue counts
      puzzles.forEach(puzzle => {
        expect(validateSamuraiPuzzle(puzzle)).toBe(true);
        const clueCount = countSamuraiClues(puzzle);
        expect(clueCount).toBeGreaterThanOrEqual(90);
        expect(clueCount).toBeLessThanOrEqual(110);
      });
    });

    it('should support the full generation-to-puzzle workflow', () => {
      // Complete workflow test
      const { solution } = generator.generateSamuraiSudoku();
      expect(validateSamuraiPuzzle(solution)).toBe(true);
      
      const puzzle = generator.createSamuraiPuzzle(solution, 125);
      expect(validateSamuraiPuzzle(puzzle)).toBe(true);
      
      const clueCount = countSamuraiClues(puzzle);
      expect(clueCount).toBeGreaterThan(0);
      expect(clueCount).toBeLessThan(405);
    });
  });
});