import type { 
  PuzzleType, 
  SudokuPuzzle, 
  SamuraiSudokuPuzzle, 
  AnyPuzzle, 
  PuzzleStats 
} from "#shared/types/sudoku";

import { ref } from "vue";

export const useSudokuGenerator = () => {
  const puzzles = ref<AnyPuzzle[]>([]);

  // Core Sudoku validation logic
  const isValid = (
    grid: number[],
    row: number,
    col: number,
    num: number,
  ): boolean => {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (grid[row * 9 + x] === num) return false;
    }

    // Check column
    for (let x = 0; x < 9; x++) {
      if (grid[x * 9 + col] === num) return false;
    }

    // Check 3x3 box
    const startRow = row - (row % 3);
    const startCol = col - (col % 3);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[(i + startRow) * 9 + j + startCol] === num) return false;
      }
    }

    return true;
  };

  // Sudoku solving algorithm using backtracking
  const solveSudoku = (grid: number[]): boolean => {
    for (let i = 0; i < 81; i++) {
      const row = Math.floor(i / 9);
      const col = i % 9;

      if (grid[i] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(grid, row, col, num)) {
            grid[i] = num;
            if (solveSudoku(grid)) return true;
            grid[i] = 0;
          }
        }
        return false;
      }
    }
    return true;
  };

  // Utility function to shuffle array with proper type safety
  const shuffleArray = <T>(array: T[]): void => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      // Type-safe swap with proper null checking
      const temp = array[i];
      const swapItem = array[j];
      if (temp !== undefined && swapItem !== undefined) {
        array[i] = swapItem;
        array[j] = temp;
      }
    }
  };

  // Fill a 3x3 box with random numbers
  const fillBox = (grid: number[], row: number, col: number): void => {
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    shuffleArray(nums);

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const numValue = nums[i * 3 + j];
        if (numValue !== undefined) {
          grid[(row + i) * 9 + col + j] = numValue;
        }
      }
    }
  };

  // Generate a complete valid Sudoku grid
  const generateCompleteSudoku = (): number[] => {
    const grid = new Array(81).fill(0);

    // Fill diagonal 3x3 boxes first (they don't affect each other)
    for (let i = 0; i < 9; i += 3) {
      fillBox(grid, i, i);
    }

    // Fill remaining cells using backtracking
    solveSudoku(grid);
    return grid;
  };

  // Create a puzzle by removing numbers from complete grid
  const createPuzzle = (solution: number[], clues: number): number[] => {
    const puzzle = [...solution];
    const positions = Array.from({ length: 81 }, (_, i) => i);
    shuffleArray(positions);

    const toRemove = 81 - clues;

    // Remove numbers to create puzzle with proper bounds checking
    for (let i = 0; i < toRemove && i < positions.length; i++) {
      const position = positions[i];
      if (position !== undefined) {
        puzzle[position] = 0;
      }
    }

    return puzzle;
  };

  // Samurai Sudoku generation
  const generateSamuraiSudoku = (): {
    puzzle: number[][];
    solution: number[][];
  } => {
    // Generate 5 complete grids
    const grids = Array.from({ length: 5 }, () => generateCompleteSudoku());

    // Apply overlapping constraints for Samurai pattern
    // Grid layout: 0=top-left, 1=top-right, 2=center, 3=bottom-left, 4=bottom-right

    // Overlap top-left (0) with center (2) - bottom-right of 0 = top-left of 2
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const centerGrid = grids[2];
        const topLeftGrid = grids[0];
        if (centerGrid && topLeftGrid) {
          const value = centerGrid[i * 9 + j]; // Top-left of center
          if (value !== undefined) {
            topLeftGrid[(i + 6) * 9 + (j + 6)] = value; // Bottom-right of top-left
          }
        }
      }
    }

    // Overlap top-right (1) with center (2) - bottom-left of 1 = top-right of 2
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const centerGrid = grids[2];
        const topRightGrid = grids[1];
        if (centerGrid && topRightGrid) {
          const value = centerGrid[i * 9 + (j + 6)]; // Top-right of center
          if (value !== undefined) {
            topRightGrid[(i + 6) * 9 + j] = value; // Bottom-left of top-right
          }
        }
      }
    }

    // Overlap bottom-left (3) with center (2) - top-right of 3 = bottom-left of 2
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const centerGrid = grids[2];
        const bottomLeftGrid = grids[3];
        if (centerGrid && bottomLeftGrid) {
          const value = centerGrid[(i + 6) * 9 + j]; // Bottom-left of center
          if (value !== undefined) {
            bottomLeftGrid[i * 9 + (j + 6)] = value; // Top-right of bottom-left
          }
        }
      }
    }

    // Overlap bottom-right (4) with center (2) - top-left of 4 = bottom-right of 2
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const centerGrid = grids[2];
        const bottomRightGrid = grids[4];
        if (centerGrid && bottomRightGrid) {
          const value = centerGrid[(i + 6) * 9 + (j + 6)]; // Bottom-right of center
          if (value !== undefined) {
            bottomRightGrid[i * 9 + j] = value; // Top-left of bottom-right
          }
        }
      }
    }

    return { solution: grids, puzzle: grids.map((grid) => [...grid]) };
  };

  // Create Samurai puzzle by removing numbers
  const createSamuraiPuzzle = (
    solution: number[][],
    totalClues: number,
  ): number[][] => {
    const puzzle = solution.map((grid) => [...grid]);
    const cluesPerGrid = Math.floor(totalClues / 5);

    // Remove numbers from each grid
    for (let gridIndex = 0; gridIndex < 5; gridIndex++) {
      const positions = Array.from({ length: 81 }, (_, i) => i);
      shuffleArray(positions);

      const toRemove = 81 - cluesPerGrid;
      const currentGrid = puzzle[gridIndex];

      for (let i = 0; i < toRemove && i < positions.length; i++) {
        const position = positions[i];
        if (position !== undefined && currentGrid) {
          currentGrid[position] = 0;
        }
      }
    }

    return puzzle;
  };

  // Generate multiple puzzles with progress tracking
  const generatePuzzles = async (
    count: number,
    clues: number,
    onProgress?: () => void,
    puzzleType: PuzzleType = "regular",
  ): Promise<AnyPuzzle[]> => {
    puzzles.value = [];

    for (let i = 0; i < count; i++) {
      if (puzzleType === "samurai") {
        const { solution } = generateSamuraiSudoku();
        const puzzle = createSamuraiPuzzle(solution, clues);

        puzzles.value.push({
          id: i + 1,
          puzzle: puzzle,
          solution: solution,
          createdAt: new Date().toISOString(),
          type: "samurai",
        } as SamuraiSudokuPuzzle);
      } else {
        const solution = generateCompleteSudoku();
        const puzzle = createPuzzle(solution, clues);

        puzzles.value.push({
          id: i + 1,
          puzzle: puzzle,
          solution: solution,
          createdAt: new Date().toISOString(),
          type: "regular",
        } as SudokuPuzzle);
      }

      if (onProgress) onProgress();

      // Allow UI to update - using nextTick in Nuxt
      await nextTick();
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    return puzzles.value;
  };

  // Validate a complete solution
  const isValidSolution = (grid: number[]): boolean => {
    for (let i = 0; i < 81; i++) {
      const row = Math.floor(i / 9);
      const col = i % 9;
      const num = grid[i];

      if (
        num === undefined ||
        num === 0 ||
        !isValid([...grid.slice(0, i), 0, ...grid.slice(i + 1)], row, col, num)
      ) {
        return false;
      }
    }
    return true;
  };

  // Get puzzle statistics
  const getPuzzleStats = (): PuzzleStats | null => {
    if (puzzles.value.length === 0) return null;

    let totalClues = 0;
    puzzles.value.forEach((p) => {
      if (p.type === "regular") {
        totalClues += (p as SudokuPuzzle).puzzle.filter(
          (cell) => cell !== 0,
        ).length;
      } else {
        totalClues += (p as SamuraiSudokuPuzzle).puzzle.reduce(
          (sum, grid) => sum + grid.filter((cell) => cell !== 0).length,
          0,
        );
      }
    });

    return {
      totalPuzzles: puzzles.value.length,
      averageClues: totalClues / puzzles.value.length,
      createdAt: puzzles.value[0]?.createdAt,
    };
  };

  const clearPuzzles = (): void => {
    puzzles.value = [];
  };

  return {
    // State - return mutable reference instead of readonly for external usage
    puzzles,

    // Core generation functions
    generatePuzzles,
    clearPuzzles,

    // Utility functions
    isValid,
    isValidSolution,
    getPuzzleStats,

    // Internal functions (exposed for testing)
    generateCompleteSudoku,
    createPuzzle,
    solveSudoku,
    generateSamuraiSudoku,
    createSamuraiPuzzle,
  };
};
