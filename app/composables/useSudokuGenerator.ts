import type { 
  PuzzleType, 
  SudokuPuzzle, 
  SamuraiSudokuPuzzle, 
  AnyPuzzle, 
  PuzzleStats 
} from "#shared/types/sudoku";

import { ref, nextTick } from "vue";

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

  // Overlap region definitions for Samurai Sudoku
  interface OverlapRegion {
    sourceGrid: number;
    targetGrid: number;
    sourceStartRow: number;
    sourceStartCol: number;
    targetStartRow: number;
    targetStartCol: number;
  }

  // Corrected overlap mappings for Samurai layout
  // Grid layout: 0=top-left, 1=top-right, 2=center, 3=bottom-left, 4=bottom-right
  const getOverlapRegions = (): OverlapRegion[] => [
    {
      // Top-left grid overlaps with center grid
      sourceGrid: 0,
      targetGrid: 2,
      sourceStartRow: 6, // Bottom-right 3x3 of top-left grid
      sourceStartCol: 6,
      targetStartRow: 0, // Top-left 3x3 of center grid
      targetStartCol: 0,
    },
    {
      // Top-right grid overlaps with center grid
      sourceGrid: 1,
      targetGrid: 2,
      sourceStartRow: 6, // Bottom-left 3x3 of top-right grid
      sourceStartCol: 0,
      targetStartRow: 0, // Top-right 3x3 of center grid
      targetStartCol: 6,
    },
    {
      // Bottom-left grid overlaps with center grid
      sourceGrid: 3,
      targetGrid: 2,
      sourceStartRow: 0, // Top-right 3x3 of bottom-left grid
      sourceStartCol: 6,
      targetStartRow: 6, // Bottom-left 3x3 of center grid
      targetStartCol: 0,
    },
    {
      // Bottom-right grid overlaps with center grid
      sourceGrid: 4,
      targetGrid: 2,
      sourceStartRow: 0, // Top-left 3x3 of bottom-right grid
      sourceStartCol: 0,
      targetStartRow: 6, // Bottom-right 3x3 of center grid
      targetStartCol: 6,
    },
  ];

  // Apply overlap constraints between two grids
  const applyOverlapConstraint = (
    grids: number[][],
    overlap: OverlapRegion,
  ): boolean => {
    const sourceGrid = grids[overlap.sourceGrid];
    const targetGrid = grids[overlap.targetGrid];

    if (!sourceGrid || !targetGrid) {
      return false;
    }

    // Bounds checking
    if (
      overlap.sourceStartRow < 0 ||
      overlap.sourceStartRow + 3 > 9 ||
      overlap.sourceStartCol < 0 ||
      overlap.sourceStartCol + 3 > 9 ||
      overlap.targetStartRow < 0 ||
      overlap.targetStartRow + 3 > 9 ||
      overlap.targetStartCol < 0 ||
      overlap.targetStartCol + 3 > 9
    ) {
      return false;
    }

    // Copy values from target grid to source grid overlap region
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const targetRow = overlap.targetStartRow + i;
        const targetCol = overlap.targetStartCol + j;
        const sourceRow = overlap.sourceStartRow + i;
        const sourceCol = overlap.sourceStartCol + j;

        const targetIndex = targetRow * 9 + targetCol;
        const sourceIndex = sourceRow * 9 + sourceCol;

        const targetValue = targetGrid[targetIndex];
        if (targetValue !== undefined) {
          sourceGrid[sourceIndex] = targetValue;
        }
      }
    }

    return true;
  };

  // Generate a connected grid that respects overlap constraints
  const generateConnectedGrid = (
    centerGrid: number[],
    overlap: OverlapRegion,
  ): number[] | null => {
    const maxAttempts = 100;
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const grid = new Array(81).fill(0);
      
      // Step 1: Copy the overlap region from center grid
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const centerRow = overlap.targetStartRow + i;
          const centerCol = overlap.targetStartCol + j;
          const gridRow = overlap.sourceStartRow + i;
          const gridCol = overlap.sourceStartCol + j;
          
          const centerIndex = centerRow * 9 + centerCol;
          const gridIndex = gridRow * 9 + gridCol;
          
          const centerValue = centerGrid[centerIndex];
          if (centerValue !== undefined) {
            grid[gridIndex] = centerValue;
          }
        }
      }
      
      // Step 2: Try to solve the grid using backtracking
      // The solveSudoku function will respect the pre-filled overlap region
      const gridCopy = [...grid];
      if (solveSudoku(gridCopy)) {
        return gridCopy;
      }
    }
    
    return null; // Failed to generate valid grid
  };

  // Constraint-aware Samurai Sudoku generation
  const generateSamuraiSudoku = (): {
    puzzle: number[][];
    solution: number[][];
  } => {
    const maxAttempts = 10;
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      // Step 1: Generate center grid first (serves as constraint anchor)
      const centerGrid = generateCompleteSudoku();
      const grids: number[][] = [
        new Array(81).fill(0), // top-left
        new Array(81).fill(0), // top-right
        centerGrid,             // center
        new Array(81).fill(0), // bottom-left
        new Array(81).fill(0), // bottom-right
      ];
      
      // Step 2: Generate connected grids with overlap constraints
      const overlapRegions = getOverlapRegions();
      let allGridsGenerated = true;
      
      for (const overlap of overlapRegions) {
        const connectedGrid = generateConnectedGrid(centerGrid, overlap);
        if (!connectedGrid) {
          allGridsGenerated = false;
          break;
        }
        grids[overlap.sourceGrid] = connectedGrid;
      }
      
      if (allGridsGenerated) {
        return { solution: grids, puzzle: grids.map((grid) => [...grid]) };
      }
    }
    
    // Fallback: if constraint-aware generation fails, use the old method
    // This ensures we always return something, even if not optimal
    console.warn('Constraint-aware Samurai generation failed, using fallback method');
    const grids = Array.from({ length: 5 }, () => generateCompleteSudoku());
    const overlapRegions = getOverlapRegions();
    
    for (const overlap of overlapRegions) {
      applyOverlapConstraint(grids, overlap);
    }
    
    return { solution: grids, puzzle: grids.map((grid) => [...grid]) };
  };

  // Validate individual grid within Samurai puzzle
  const validateIndividualGridInSamurai = (grid: number[]): boolean => {
    // Check if grid has valid dimensions
    if (!grid || grid.length !== 81) {
      return false;
    }

    // Check each filled cell for validity
    for (let i = 0; i < 81; i++) {
      const row = Math.floor(i / 9);
      const col = i % 9;
      const num = grid[i];

      // Skip empty cells
      if (num === 0 || num === undefined) continue;

      // Check if number is valid (1-9)
      if (num < 1 || num > 9) {
        return false;
      }

      // Create a temporary grid without the current cell to test validity
      const tempGrid = [...grid];
      tempGrid[i] = 0;

      // Check if placing this number at this position is valid
      if (!isValid(tempGrid, row, col, num)) {
        return false;
      }
    }

    return true;
  };

  // Validate overlap consistency between connected grids
  const validateOverlapConsistency = (grids: number[][]): boolean => {
    if (!grids || grids.length !== 5) {
      return false;
    }

    const overlapRegions = getOverlapRegions();

    for (const overlap of overlapRegions) {
      const sourceGrid = grids[overlap.sourceGrid];
      const targetGrid = grids[overlap.targetGrid];

      if (!sourceGrid || !targetGrid) {
        return false;
      }

      // Check each cell in the overlap region
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const sourceRow = overlap.sourceStartRow + i;
          const sourceCol = overlap.sourceStartCol + j;
          const targetRow = overlap.targetStartRow + i;
          const targetCol = overlap.targetStartCol + j;

          const sourceIndex = sourceRow * 9 + sourceCol;
          const targetIndex = targetRow * 9 + targetCol;

          const sourceValue = sourceGrid[sourceIndex];
          const targetValue = targetGrid[targetIndex];

          // Both cells must have the same value (including 0 for empty)
          if (sourceValue !== targetValue) {
            return false;
          }
        }
      }
    }

    return true;
  };

  // Validate complete Samurai puzzle
  const validateSamuraiPuzzle = (grids: number[][]): boolean => {
    // Check basic structure
    if (!grids || grids.length !== 5) {
      return false;
    }

    // Validate each individual grid
    for (let i = 0; i < 5; i++) {
      if (!validateIndividualGridInSamurai(grids[i]!)) {
        return false;
      }
    }

    // Validate overlap consistency
    if (!validateOverlapConsistency(grids)) {
      return false;
    }

    return true;
  };

  // Create Samurai puzzle by removing numbers (simplified approach)
  const createSamuraiPuzzle = (
    solution: number[][],
    totalClues: number,
  ): number[][] => {
    // Input validation
    if (!solution || solution.length !== 5) {
      return Array.from({ length: 5 }, () => new Array(81).fill(0));
    }
    
    const puzzle = solution.map((grid) => [...grid]);
    
    // Simple approach: distribute clues evenly across grids
    const cluesPerGrid = Math.floor(totalClues / 5);
    
    // Remove clues from each grid independently
    for (let gridIndex = 0; gridIndex < 5; gridIndex++) {
      const currentGrid = puzzle[gridIndex];
      if (!currentGrid) continue;
      
      const positions = Array.from({ length: 81 }, (_, i) => i);
      shuffleArray(positions);
      
      const toRemove = Math.max(0, 81 - cluesPerGrid);
      
      for (let i = 0; i < toRemove && i < positions.length; i++) {
        const position = positions[i];
        if (position !== undefined) {
          currentGrid[position] = 0;
        }
      }
    }
    
    // Ensure overlap consistency by copying values between overlapping regions
    const overlapRegions = getOverlapRegions();
    
    for (const overlap of overlapRegions) {
      const sourceGrid = puzzle[overlap.sourceGrid];
      const targetGrid = puzzle[overlap.targetGrid];
      
      if (!sourceGrid || !targetGrid) continue;
      
      // Copy values from target grid to source grid in overlap region
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const sourceRow = overlap.sourceStartRow + i;
          const sourceCol = overlap.sourceStartCol + j;
          const targetRow = overlap.targetStartRow + i;
          const targetCol = overlap.targetStartCol + j;
          
          const sourceIndex = sourceRow * 9 + sourceCol;
          const targetIndex = targetRow * 9 + targetCol;
          
          // Use the value from the target grid (center grid takes precedence)
          const targetValue = targetGrid[targetIndex];
          if (targetValue !== undefined) {
            sourceGrid[sourceIndex] = targetValue;
          }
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

    // Samurai validation functions
    validateSamuraiPuzzle,
    validateOverlapConsistency,
    validateIndividualGridInSamurai,
  };
};
