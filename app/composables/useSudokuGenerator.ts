export interface SudokuPuzzle {
  id: number;
  puzzle: number[];
  solution: number[];
  createdAt: string;
}

export interface PuzzleStats {
  totalPuzzles: number;
  averageClues: number;
  createdAt?: string;
}

export const useSudokuGenerator = () => {
  const puzzles = ref<SudokuPuzzle[]>([]);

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

  // Generate multiple puzzles with progress tracking
  const generatePuzzles = async (
    count: number,
    clues: number,
    onProgress?: () => void,
  ): Promise<SudokuPuzzle[]> => {
    puzzles.value = [];

    for (let i = 0; i < count; i++) {
      const solution = generateCompleteSudoku();
      const puzzle = createPuzzle(solution, clues);

      puzzles.value.push({
        id: i + 1,
        puzzle: puzzle,
        solution: solution,
        createdAt: new Date().toISOString(),
      });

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

    return {
      totalPuzzles: puzzles.value.length,
      averageClues:
        puzzles.value.reduce(
          (sum, p) => sum + p.puzzle.filter((cell) => cell !== 0).length,
          0,
        ) / puzzles.value.length,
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
  };
};
