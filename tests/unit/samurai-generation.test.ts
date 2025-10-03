import { describe, it, expect, beforeEach } from 'vitest';
import { useSudokuGenerator } from '../../app/composables/useSudokuGenerator';
import { 
  validateSamuraiPuzzle, 
  validateSamuraiOverlaps, 
  validateSamuraiIndividualGrids,
  countSamuraiClues,
  areSamuraiGridsComplete
} from '../utils/sudoku-test-utils';
import { samuraiTestGrids } from '../fixtures/sudoku-grids';

describe('Samurai Sudoku Generation', () => {
  let generator: ReturnType<typeof useSudokuGenerator>;

  beforeEach(() => {
    generator = useSudokuGenerator();
  });

  describe('generateSamuraiSudoku', () => {
    it('should generate 5 interconnected grids', () => {
      const result = generator.generateSamuraiSudoku();
      
      expect(result.solution).toBeDefined();
      expect(result.puzzle).toBeDefined();
      expect(result.solution).toHaveLength(5);
      expect(result.puzzle).toHaveLength(5);
      
      // Each grid should have 81 cells
      result.solution.forEach((grid, index) => {
        expect(grid).toHaveLength(81);
        expect(grid.every(cell => typeof cell === 'number')).toBe(true);
      });
    });

    it('should generate valid complete Sudoku solutions', () => {
      const result = generator.generateSamuraiSudoku();
      
      // Each individual grid should be a valid complete Sudoku
      result.solution.forEach((grid, index) => {
        expect(areSamuraiGridsComplete([grid])).toBe(true);
        expect(generator.isValidSolution(grid)).toBe(true);
      });
    });

    it('should maintain overlap consistency between connected grids', () => {
      const result = generator.generateSamuraiSudoku();
      
      expect(validateSamuraiOverlaps(result.solution)).toBe(true);
    });

    it('should generate valid Samurai puzzle structure', () => {
      const result = generator.generateSamuraiSudoku();
      
      expect(validateSamuraiPuzzle(result.solution)).toBe(true);
    });

    it('should generate different puzzles on multiple calls', () => {
      const result1 = generator.generateSamuraiSudoku();
      const result2 = generator.generateSamuraiSudoku();
      
      // At least one grid should be different
      let isDifferent = false;
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 81; j++) {
          if (result1.solution[i][j] !== result2.solution[i][j]) {
            isDifferent = true;
            break;
          }
        }
        if (isDifferent) break;
      }
      
      expect(isDifferent).toBe(true);
    });

    it('should handle generation failures gracefully', () => {
      // Test multiple generations to ensure consistency
      for (let i = 0; i < 5; i++) {
        const result = generator.generateSamuraiSudoku();
        expect(result).toBeDefined();
        expect(result.solution).toHaveLength(5);
        expect(validateSamuraiPuzzle(result.solution)).toBe(true);
      }
    });
  });

  describe('Overlap Region Calculations', () => {
    it('should correctly map top-left grid to center grid overlap', () => {
      const result = generator.generateSamuraiSudoku();
      const grids = result.solution;
      
      // Top-left grid (0) bottom-right 3x3 should match center grid (2) top-left 3x3
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const topLeftPos = (6 + i) * 9 + (6 + j); // Bottom-right of grid 0
          const centerPos = (0 + i) * 9 + (0 + j);   // Top-left of grid 2
          
          expect(grids[0][topLeftPos]).toBe(grids[2][centerPos]);
        }
      }
    });

    it('should correctly map top-right grid to center grid overlap', () => {
      const result = generator.generateSamuraiSudoku();
      const grids = result.solution;
      
      // Top-right grid (1) bottom-left 3x3 should match center grid (2) top-right 3x3
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const topRightPos = (6 + i) * 9 + (0 + j); // Bottom-left of grid 1
          const centerPos = (0 + i) * 9 + (6 + j);   // Top-right of grid 2
          
          expect(grids[1][topRightPos]).toBe(grids[2][centerPos]);
        }
      }
    });

    it('should correctly map bottom-left grid to center grid overlap', () => {
      const result = generator.generateSamuraiSudoku();
      const grids = result.solution;
      
      // Bottom-left grid (3) top-right 3x3 should match center grid (2) bottom-left 3x3
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const bottomLeftPos = (0 + i) * 9 + (6 + j); // Top-right of grid 3
          const centerPos = (6 + i) * 9 + (0 + j);     // Bottom-left of grid 2
          
          expect(grids[3][bottomLeftPos]).toBe(grids[2][centerPos]);
        }
      }
    });

    it('should correctly map bottom-right grid to center grid overlap', () => {
      const result = generator.generateSamuraiSudoku();
      const grids = result.solution;
      
      // Bottom-right grid (4) top-left 3x3 should match center grid (2) bottom-right 3x3
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const bottomRightPos = (0 + i) * 9 + (0 + j); // Top-left of grid 4
          const centerPos = (6 + i) * 9 + (6 + j);       // Bottom-right of grid 2
          
          expect(grids[4][bottomRightPos]).toBe(grids[2][centerPos]);
        }
      }
    });

    it('should maintain all overlap constraints simultaneously', () => {
      const result = generator.generateSamuraiSudoku();
      
      expect(validateSamuraiOverlaps(result.solution)).toBe(true);
      expect(validateSamuraiIndividualGrids(result.solution)).toBe(true);
    });
  });

  describe('Constraint Application', () => {
    it('should generate center grid first and use it as constraint anchor', () => {
      // Test multiple generations to ensure center grid drives constraints
      for (let attempt = 0; attempt < 3; attempt++) {
        const result = generator.generateSamuraiSudoku();
        const centerGrid = result.solution[2];
        
        // Center grid should be complete and valid
        expect(areSamuraiGridsComplete([centerGrid])).toBe(true);
        expect(generator.isValidSolution(centerGrid)).toBe(true);
        
        // All connected grids should respect center grid constraints
        expect(validateSamuraiOverlaps(result.solution)).toBe(true);
      }
    });

    it('should generate connected grids that respect overlap constraints', () => {
      const result = generator.generateSamuraiSudoku();
      
      // Each connected grid should be valid individually
      for (let i = 0; i < 5; i++) {
        if (i !== 2) { // Skip center grid
          expect(generator.isValidSolution(result.solution[i])).toBe(true);
        }
      }
      
      // All overlaps should be consistent
      expect(validateSamuraiOverlaps(result.solution)).toBe(true);
    });

    it('should handle constraint conflicts with backtracking', () => {
      // Generate multiple puzzles to test backtracking scenarios
      const results = [];
      for (let i = 0; i < 5; i++) {
        results.push(generator.generateSamuraiSudoku());
      }
      
      // All should be valid despite potential conflicts during generation
      results.forEach((result, index) => {
        expect(validateSamuraiPuzzle(result.solution)).toBe(true);
      });
    });
  });

  describe('Cross-Grid Consistency', () => {
    it('should maintain Sudoku validity across all individual grids', () => {
      const result = generator.generateSamuraiSudoku();
      
      result.solution.forEach((grid, index) => {
        expect(generator.isValidSolution(grid)).toBe(true);
      });
    });

    it('should ensure overlapping regions have identical values', () => {
      const result = generator.generateSamuraiSudoku();
      
      expect(validateSamuraiOverlaps(result.solution)).toBe(true);
    });

    it('should validate complete Samurai puzzle structure', () => {
      const result = generator.generateSamuraiSudoku();
      
      expect(generator.validateSamuraiPuzzle(result.solution)).toBe(true);
    });

    it('should pass individual grid validation within Samurai context', () => {
      const result = generator.generateSamuraiSudoku();
      
      result.solution.forEach((grid, index) => {
        expect(generator.validateIndividualGridInSamurai(grid)).toBe(true);
      });
    });

    it('should pass overlap consistency validation', () => {
      const result = generator.generateSamuraiSudoku();
      
      expect(generator.validateOverlapConsistency(result.solution)).toBe(true);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle invalid grid structures gracefully', () => {
      // Test with invalid grid arrays
      expect(generator.validateSamuraiPuzzle([])).toBe(false);
      expect(generator.validateSamuraiPuzzle([[], [], [], [], []])).toBe(false);
      
      // Test with wrong number of grids
      const validResult = generator.generateSamuraiSudoku();
      expect(generator.validateSamuraiPuzzle(validResult.solution.slice(0, 4))).toBe(false);
    });

    it('should validate individual grids with proper bounds checking', () => {
      // Test with invalid grid sizes
      expect(generator.validateIndividualGridInSamurai([])).toBe(false);
      expect(generator.validateIndividualGridInSamurai(Array(80).fill(0))).toBe(false);
      expect(generator.validateIndividualGridInSamurai(Array(82).fill(0))).toBe(false);
      
      // Test with invalid values
      const invalidGrid = Array(81).fill(0);
      invalidGrid[0] = 10; // Invalid value
      expect(generator.validateIndividualGridInSamurai(invalidGrid)).toBe(false);
      
      invalidGrid[0] = -1; // Invalid value
      expect(generator.validateIndividualGridInSamurai(invalidGrid)).toBe(false);
    });

    it('should handle overlap consistency validation edge cases', () => {
      // Test with null/undefined grids
      expect(generator.validateOverlapConsistency([])).toBe(false);
      expect(generator.validateOverlapConsistency([null, null, null, null, null] as any)).toBe(false);
      
      // Test with inconsistent overlaps using fixture data
      const invalidSamurai = samuraiTestGrids.find(grid => !grid.isValid);
      if (invalidSamurai) {
        expect(generator.validateOverlapConsistency(invalidSamurai.grids)).toBe(false);
      }
    });

    it('should maintain performance within reasonable bounds', () => {
      const startTime = performance.now();
      
      // Generate a few puzzles to test performance
      for (let i = 0; i < 3; i++) {
        const result = generator.generateSamuraiSudoku();
        expect(validateSamuraiPuzzle(result.solution)).toBe(true);
      }
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      // Should complete within reasonable time (adjust threshold as needed)
      expect(totalTime).toBeLessThan(10000); // 10 seconds for 3 puzzles
    });
  });

  describe('Validation Functions', () => {
    it('should correctly validate known valid Samurai puzzles', () => {
      const validSamurai = samuraiTestGrids.find(grid => grid.isValid);
      if (validSamurai) {
        expect(generator.validateSamuraiPuzzle(validSamurai.grids)).toBe(true);
        expect(generator.validateOverlapConsistency(validSamurai.grids)).toBe(true);
        expect(validateSamuraiIndividualGrids(validSamurai.grids)).toBe(true);
      }
    });

    it('should correctly identify invalid Samurai puzzles', () => {
      const invalidSamurai = samuraiTestGrids.find(grid => !grid.isValid);
      if (invalidSamurai) {
        expect(generator.validateSamuraiPuzzle(invalidSamurai.grids)).toBe(false);
      }
    });

    it('should validate individual grid components correctly', () => {
      const result = generator.generateSamuraiSudoku();
      
      // Test each validation component
      expect(validateSamuraiIndividualGrids(result.solution)).toBe(true);
      expect(validateSamuraiOverlaps(result.solution)).toBe(true);
      expect(validateSamuraiPuzzle(result.solution)).toBe(true);
    });
  });
});