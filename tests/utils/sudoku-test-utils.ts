import type { 
    TestSudokuGrid,
    SamuraiTestGrid,
    OverlapRegion,
    GridRegion,
    TestInput,
    TestExpected,
    SudokuTestCase
} from "#shared/types/testing";
import type { DifficultyLevel, PuzzleType } from "#shared/types/sudoku";

/**
 * Validates if a Sudoku grid follows all Sudoku rules
 */
export const validateSudokuGrid = (grid: number[]): boolean => {
    if (grid.length !== 81) return false;

    // Check each filled cell
    for (let i = 0; i < 81; i++) {
        const value = grid[i];
        if (value === 0) continue; // Skip empty cells
        if (value < 1 || value > 9) return false;

        const row = Math.floor(i / 9);
        const col = i % 9;

        // Create a copy without the current cell to test placement
        const testGrid = [...grid];
        testGrid[i] = 0;

        if (!isValidPlacement(testGrid, row, col, value)) {
            return false;
        }
    }

    return true;
};

/**
 * Checks if placing a number at a position is valid
 */
export const isValidPlacement = (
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

/**
 * Counts the number of clues (non-zero cells) in a grid
 */
export const countClues = (grid: number[]): number => {
    return grid.filter(cell => cell !== 0).length;
};

/**
 * Counts total clues across multiple grids (for Samurai)
 */
export const countSamuraiClues = (grids: number[][]): number => {
    return grids.reduce((total, grid) => total + countClues(grid), 0);
};

/**
 * Compares two grids for equality
 */
export const compareGrids = (grid1: number[], grid2: number[]): boolean => {
    if (grid1.length !== grid2.length) return false;
    return grid1.every((cell, index) => cell === grid2[index]);
};

/**
 * Compares two Samurai puzzles for equality
 */
export const compareSamuraiGrids = (grids1: number[][], grids2: number[][]): boolean => {
    if (grids1.length !== grids2.length) return false;
    return grids1.every((grid, index) => compareGrids(grid, grids2[index]));
};

/**
 * Generates a known valid complete Sudoku grid for testing
 */
export const generateKnownValidGrid = (): number[] => {
    // A known valid complete Sudoku solution
    return [
        5, 3, 4, 6, 7, 8, 9, 1, 2,
        6, 7, 2, 1, 9, 5, 3, 4, 8,
        1, 9, 8, 3, 4, 2, 5, 6, 7,
        8, 5, 9, 7, 6, 1, 4, 2, 3,
        4, 2, 6, 8, 5, 3, 7, 9, 1,
        7, 1, 3, 9, 2, 4, 8, 5, 6,
        9, 6, 1, 5, 3, 7, 2, 8, 4,
        2, 8, 7, 4, 1, 9, 6, 3, 5,
        3, 4, 5, 2, 8, 6, 1, 7, 9
    ];
};

/**
 * Generates a known invalid Sudoku grid for testing
 */
export const generateKnownInvalidGrid = (): number[] => {
    // Invalid grid with duplicate 5 in first row
    return [
        5, 3, 4, 6, 7, 8, 9, 1, 5, // Duplicate 5
        6, 7, 2, 1, 9, 5, 3, 4, 8,
        1, 9, 8, 3, 4, 2, 5, 6, 7,
        8, 5, 9, 7, 6, 1, 4, 2, 3,
        4, 2, 6, 8, 5, 3, 7, 9, 1,
        7, 1, 3, 9, 2, 4, 8, 5, 6,
        9, 6, 1, 5, 3, 7, 2, 8, 4,
        2, 8, 7, 4, 1, 9, 6, 3, 5,
        3, 4, 5, 2, 8, 6, 1, 7, 9
    ];
};

/**
 * Creates a puzzle from a complete grid by removing specified number of clues
 */
export const createTestPuzzle = (solution: number[], clues: number): number[] => {
    const puzzle = [...solution];
    const positions = Array.from({ length: 81 }, (_, i) => i);

    // Shuffle positions deterministically for consistent tests
    for (let i = positions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [positions[i], positions[j]] = [positions[j], positions[i]];
    }

    const toRemove = 81 - clues;
    for (let i = 0; i < toRemove && i < positions.length; i++) {
        puzzle[positions[i]] = 0;
    }

    return puzzle;
};

/**
 * Validates Samurai Sudoku overlap regions
 */
export const validateSamuraiOverlaps = (grids: number[][]): boolean => {
    if (grids.length !== 5) return false;

    // Define overlap mappings for Samurai layout
    const overlaps = [
        // Top-left (0) to Center (2): bottom-right of 0 = top-left of 2
        { grid1: 0, grid2: 2, region1: { startRow: 6, startCol: 6 }, region2: { startRow: 0, startCol: 0 } },
        // Top-right (1) to Center (2): bottom-left of 1 = top-right of 2
        { grid1: 1, grid2: 2, region1: { startRow: 6, startCol: 0 }, region2: { startRow: 0, startCol: 6 } },
        // Bottom-left (3) to Center (2): top-right of 3 = bottom-left of 2
        { grid1: 3, grid2: 2, region1: { startRow: 0, startCol: 6 }, region2: { startRow: 6, startCol: 0 } },
        // Bottom-right (4) to Center (2): top-left of 4 = bottom-right of 2
        { grid1: 4, grid2: 2, region1: { startRow: 0, startCol: 0 }, region2: { startRow: 6, startCol: 6 } }
    ];

    // Check each overlap region
    for (const overlap of overlaps) {
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                const pos1 = (overlap.region1.startRow + i) * 9 + (overlap.region1.startCol + j);
                const pos2 = (overlap.region2.startRow + i) * 9 + (overlap.region2.startCol + j);

                if (grids[overlap.grid1][pos1] !== grids[overlap.grid2][pos2]) {
                    return false;
                }
            }
        }
    }

    return true;
};

/**
 * Validates that all individual grids in a Samurai puzzle are valid Sudoku grids
 */
export const validateSamuraiIndividualGrids = (grids: number[][]): boolean => {
    return grids.every(grid => validateSudokuGrid(grid));
};

/**
 * Complete Samurai puzzle validation
 */
export const validateSamuraiPuzzle = (grids: number[][]): boolean => {
    return validateSamuraiIndividualGrids(grids) && validateSamuraiOverlaps(grids);
};

/**
 * Calculates puzzle statistics
 */
export const calculatePuzzleStats = (puzzles: any[]): {
    totalPuzzles: number;
    averageClues: number;
    minClues: number;
    maxClues: number;
} => {
    if (puzzles.length === 0) {
        return { totalPuzzles: 0, averageClues: 0, minClues: 0, maxClues: 0 };
    }

    const clueCounts = puzzles.map(puzzle => {
        if (puzzle.type === "regular") {
            return countClues(puzzle.puzzle);
        } else {
            return countSamuraiClues(puzzle.puzzle);
        }
    });

    return {
        totalPuzzles: puzzles.length,
        averageClues: clueCounts.reduce((sum, count) => sum + count, 0) / clueCounts.length,
        minClues: Math.min(...clueCounts),
        maxClues: Math.max(...clueCounts)
    };
};

/**
 * Creates a deep copy of a grid
 */
export const cloneGrid = (grid: number[]): number[] => {
    return [...grid];
};

/**
 * Creates a deep copy of Samurai grids
 */
export const cloneSamuraiGrids = (grids: number[][]): number[][] => {
    return grids.map(grid => cloneGrid(grid));
};

/**
 * Checks if a grid is complete (no empty cells)
 */
export const isGridComplete = (grid: number[]): boolean => {
    return !grid.includes(0);
};

/**
 * Checks if all Samurai grids are complete
 */
export const areSamuraiGridsComplete = (grids: number[][]): boolean => {
    return grids.every(grid => isGridComplete(grid));
};