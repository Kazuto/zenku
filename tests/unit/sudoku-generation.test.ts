import { describe, it, expect, beforeEach } from "vitest";
import { useSudokuGenerator } from "../../app/composables/useSudokuGenerator";
import { 
  validateSudokuGrid, 
  countClues, 
  isValidPlacement,
  generateKnownValidGrid,
  generateKnownInvalidGrid,
  cloneGrid
} from "../utils/sudoku-test-utils";
import { validSudokuGrids, puzzleGrids } from "../fixtures/sudoku-grids";

describe("Sudoku Generation Algorithms", () => {
  let generator: ReturnType<typeof useSudokuGenerator>;

  beforeEach(() => {
    generator = useSudokuGenerator();
  });

  describe("generateCompleteSudoku", () => {
    it("should generate a valid complete Sudoku grid", () => {
      const grid = generator.generateCompleteSudoku();
      
      expect(grid).toHaveLength(81);
      expect(validateSudokuGrid(grid)).toBe(true);
      expect(countClues(grid)).toBe(81);
    });

    it("should generate different grids on multiple calls", () => {
      const grid1 = generator.generateCompleteSudoku();
      const grid2 = generator.generateCompleteSudoku();
      
      // While theoretically possible to generate identical grids,
      // it's extremely unlikely with proper randomization
      expect(grid1).not.toEqual(grid2);
    });

    it("should generate grids with all numbers 1-9", () => {
      const grid = generator.generateCompleteSudoku();
      
      // Check that all numbers 1-9 appear exactly 9 times
      for (let num = 1; num <= 9; num++) {
        const count = grid.filter(cell => cell === num).length;
        expect(count).toBe(9);
      }
    });

    it("should generate grids with no empty cells", () => {
      const grid = generator.generateCompleteSudoku();
      
      expect(grid.every(cell => cell >= 1 && cell <= 9)).toBe(true);
      expect(grid.includes(0)).toBe(false);
    });

    it("should generate multiple valid grids consistently", () => {
      const gridCount = 5;
      const grids = [];
      
      for (let i = 0; i < gridCount; i++) {
        const grid = generator.generateCompleteSudoku();
        grids.push(grid);
        expect(validateSudokuGrid(grid)).toBe(true);
      }
      
      // Ensure all grids are different (very high probability)
      const uniqueGrids = new Set(grids.map(g => g.join(',')));
      expect(uniqueGrids.size).toBe(gridCount);
    });
  });

  describe("createPuzzle", () => {
    let validSolution: number[];

    beforeEach(() => {
      validSolution = generateKnownValidGrid();
    });

    it("should create puzzle with correct number of clues", () => {
      const clueCount = 25;
      const puzzle = generator.createPuzzle(validSolution, clueCount);
      
      expect(puzzle).toHaveLength(81);
      expect(countClues(puzzle)).toBe(clueCount);
    });

    it("should preserve original solution grid", () => {
      const originalSolution = cloneGrid(validSolution);
      const clueCount = 30;
      
      generator.createPuzzle(validSolution, clueCount);
      
      expect(validSolution).toEqual(originalSolution);
    });

    it("should create different puzzles from same solution", () => {
      const clueCount = 25;
      const puzzle1 = generator.createPuzzle(validSolution, clueCount);
      const puzzle2 = generator.createPuzzle(validSolution, clueCount);
      
      expect(puzzle1).not.toEqual(puzzle2);
    });

    it("should handle edge case clue counts", () => {
      // Minimum clues (17 is theoretical minimum for unique solution)
      const minPuzzle = generator.createPuzzle(validSolution, 17);
      expect(countClues(minPuzzle)).toBe(17);
      
      // Maximum clues (complete grid)
      const maxPuzzle = generator.createPuzzle(validSolution, 81);
      expect(countClues(maxPuzzle)).toBe(81);
      expect(maxPuzzle).toEqual(validSolution);
      
      // Zero clues (empty grid)
      const emptyPuzzle = generator.createPuzzle(validSolution, 0);
      expect(countClues(emptyPuzzle)).toBe(0);
      expect(emptyPuzzle.every(cell => cell === 0)).toBe(true);
    });

    it("should maintain valid Sudoku structure in remaining clues", () => {
      const clueCount = 25;
      const puzzle = generator.createPuzzle(validSolution, clueCount);
      
      // Check that all non-zero cells are valid placements
      for (let i = 0; i < 81; i++) {
        if (puzzle[i] !== 0) {
          const row = Math.floor(i / 9);
          const col = i % 9;
          const value = puzzle[i];
          
          // Create test grid without current cell
          const testGrid = cloneGrid(puzzle);
          testGrid[i] = 0;
          
          expect(isValidPlacement(testGrid, row, col, value)).toBe(true);
        }
      }
    });

    it("should handle various difficulty levels", () => {
      const difficulties = [
        { name: "expert", clues: 17 },
        { name: "hard", clues: 20 },
        { name: "medium", clues: 23 },
        { name: "easy", clues: 26 }
      ];

      difficulties.forEach(({ name, clues }) => {
        const puzzle = generator.createPuzzle(validSolution, clues);
        expect(countClues(puzzle)).toBe(clues);
        
        // Verify puzzle is subset of solution
        for (let i = 0; i < 81; i++) {
          if (puzzle[i] !== 0) {
            expect(puzzle[i]).toBe(validSolution[i]);
          }
        }
      });
    });
  });

  describe("solveSudoku", () => {
    it("should solve a valid solvable puzzle", () => {
      const puzzle = puzzleGrids[0].grid; // Easy puzzle from fixtures
      const puzzleCopy = cloneGrid(puzzle);
      
      const solved = generator.solveSudoku(puzzleCopy);
      
      expect(solved).toBe(true);
      expect(validateSudokuGrid(puzzleCopy)).toBe(true);
      expect(countClues(puzzleCopy)).toBe(81);
    });

    it("should preserve original clues when solving", () => {
      const puzzle = puzzleGrids[0].grid;
      const puzzleCopy = cloneGrid(puzzle);
      
      generator.solveSudoku(puzzleCopy);
      
      // Check that original clues are preserved
      for (let i = 0; i < 81; i++) {
        if (puzzle[i] !== 0) {
          expect(puzzleCopy[i]).toBe(puzzle[i]);
        }
      }
    });



    it("should handle empty grid", () => {
      const emptyGrid = new Array(81).fill(0);
      
      const solved = generator.solveSudoku(emptyGrid);
      
      expect(solved).toBe(true);
      expect(validateSudokuGrid(emptyGrid)).toBe(true);
      expect(countClues(emptyGrid)).toBe(81);
    });

    it("should handle already complete grid", () => {
      const completeGrid = generateKnownValidGrid();
      const originalGrid = cloneGrid(completeGrid);
      
      const solved = generator.solveSudoku(completeGrid);
      
      expect(solved).toBe(true);
      expect(completeGrid).toEqual(originalGrid);
    });

    it("should solve puzzles with different difficulty levels", () => {
      puzzleGrids.forEach((testGrid, index) => {
        const puzzle = cloneGrid(testGrid.grid);
        const originalClues = countClues(puzzle);
        
        const solved = generator.solveSudoku(puzzle);
        
        expect(solved).toBe(true);
        expect(validateSudokuGrid(puzzle)).toBe(true);
        expect(countClues(puzzle)).toBe(81);
        
        // Verify original clues are preserved
        let preservedClues = 0;
        for (let i = 0; i < 81; i++) {
          if (testGrid.grid[i] !== 0) {
            expect(puzzle[i]).toBe(testGrid.grid[i]);
            preservedClues++;
          }
        }
        expect(preservedClues).toBe(originalClues);
      });
    });

    it("should use backtracking algorithm correctly", () => {
      // Create a puzzle that requires backtracking
      const puzzle = new Array(81).fill(0);
      
      // Set up a scenario that will require backtracking
      // Fill first row with 1-8, leaving last cell empty
      for (let i = 0; i < 8; i++) {
        puzzle[i] = i + 1;
      }
      // This forces the algorithm to try 9 in position 8, 
      // but then needs to backtrack when filling subsequent cells
      
      const solved = generator.solveSudoku(puzzle);
      
      expect(solved).toBe(true);
      expect(validateSudokuGrid(puzzle)).toBe(true);
      expect(puzzle[8]).toBe(9); // Should have filled the missing number
    });

    it("should handle puzzles with minimal clues", () => {
      // Test with a puzzle that has very few clues
      const minimalPuzzle = new Array(81).fill(0);
      
      // Add just enough clues to make it solvable
      minimalPuzzle[0] = 1;
      minimalPuzzle[10] = 2;
      minimalPuzzle[20] = 3;
      
      const solved = generator.solveSudoku(minimalPuzzle);
      
      expect(solved).toBe(true);
      expect(validateSudokuGrid(minimalPuzzle)).toBe(true);
    });
  });

  describe("Integration tests", () => {
    it("should generate and solve puzzles in complete workflow", () => {
      // Generate complete solution
      const solution = generator.generateCompleteSudoku();
      expect(validateSudokuGrid(solution)).toBe(true);
      
      // Create puzzle from solution
      const puzzle = generator.createPuzzle(solution, 25);
      expect(countClues(puzzle)).toBe(25);
      
      // Solve the puzzle
      const puzzleCopy = cloneGrid(puzzle);
      const solved = generator.solveSudoku(puzzleCopy);
      
      expect(solved).toBe(true);
      expect(validateSudokuGrid(puzzleCopy)).toBe(true);
      
      // Verify that the solved puzzle contains all the original clues
      for (let i = 0; i < 81; i++) {
        if (puzzle[i] !== 0) {
          expect(puzzleCopy[i]).toBe(puzzle[i]);
        }
      }
      
      // Verify the solved puzzle is complete (no zeros)
      expect(puzzleCopy.every(cell => cell !== 0)).toBe(true);
    });

    it("should handle multiple generation cycles", () => {
      const cycles = 3;
      const puzzlesPerCycle = 2;
      
      for (let cycle = 0; cycle < cycles; cycle++) {
        const solutions = [];
        const puzzles = [];
        
        for (let i = 0; i < puzzlesPerCycle; i++) {
          const solution = generator.generateCompleteSudoku();
          const puzzle = generator.createPuzzle(solution, 20);
          
          solutions.push(solution);
          puzzles.push(puzzle);
          
          expect(validateSudokuGrid(solution)).toBe(true);
          expect(countClues(puzzle)).toBe(20);
        }
        
        // Verify all solutions are different
        const uniqueSolutions = new Set(solutions.map(s => s.join(',')));
        expect(uniqueSolutions.size).toBe(puzzlesPerCycle);
      }
    });

    it("should maintain performance within reasonable bounds", () => {
      const startTime = performance.now();
      const iterations = 10;
      
      for (let i = 0; i < iterations; i++) {
        const solution = generator.generateCompleteSudoku();
        const puzzle = generator.createPuzzle(solution, 25);
        const puzzleCopy = cloneGrid(puzzle);
        generator.solveSudoku(puzzleCopy);
      }
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      const averageTime = totalTime / iterations;
      
      // Should complete each cycle in reasonable time (adjust threshold as needed)
      expect(averageTime).toBeLessThan(1000); // 1 second per cycle
    });
  });
});