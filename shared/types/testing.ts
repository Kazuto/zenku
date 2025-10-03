/**
 * Testing-specific types and interfaces
 * Used for test utilities and fixtures
 */

import type { DifficultyLevel, PuzzleType } from "./sudoku";

// Test data interfaces
export interface TestSudokuGrid {
    grid: number[];
    isValid: boolean;
    clueCount: number;
    description: string;
}

export interface SamuraiTestGrid {
    grids: number[][];
    overlaps: OverlapRegion[];
    isValid: boolean;
    description: string;
}

export interface OverlapRegion {
    grid1: number;
    grid2: number;
    region1: GridRegion;
    region2: GridRegion;
}

export interface GridRegion {
    startRow: number;
    startCol: number;
    endRow: number;
    endCol: number;
}

export interface TestInput {
    difficulty?: DifficultyLevel;
    puzzleType?: PuzzleType;
    clueCount?: number;
    grid?: number[];
}

export interface TestExpected {
    isValid?: boolean;
    clueCount?: number;
    hasUniqueSolution?: boolean;
    errorMessage?: string;
}

export interface SudokuTestCase {
    name: string;
    input: TestInput;
    expected: TestExpected;
    setup?: () => void;
    cleanup?: () => void;
}