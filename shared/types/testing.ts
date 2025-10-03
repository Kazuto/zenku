/**
 * Testing-specific types and interfaces
 * Used for test utilities, fixtures, and test data structures
 */

import type { DifficultyLevel, PuzzleType } from "./sudoku";

// Test grid interfaces
export interface TestSudokuGrid {
  grid: number[];
  isValid: boolean;
  clueCount: number;
  description?: string;
}

export interface SamuraiTestGrid {
  grids: number[][];
  overlaps: OverlapRegion[];
  isValid: boolean;
  description?: string;
}

// Grid region definitions
export interface GridRegion {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export interface OverlapRegion {
  grid1: number;
  grid2: number;
  region1: GridRegion;
  region2: GridRegion;
}

// Test case structures
export interface TestInput {
  difficulty?: DifficultyLevel;
  puzzleType?: PuzzleType;
  clueCount?: number;
  grid?: number[];
  grids?: number[][];
}

export interface TestExpected {
  isValid?: boolean;
  clueCount?: number;
  hasUniqueSolution?: boolean;
  errorMessage?: string;
  gridCount?: number;
}

export interface SudokuTestCase {
  name: string;
  input: TestInput;
  expected: TestExpected;
  setup?: () => void;
  cleanup?: () => void;
}

// Performance testing interfaces
export interface PerformanceMetrics {
  executionTime: number;
  memoryUsage?: number;
  operationsPerSecond?: number;
}

export interface BenchmarkResult {
  testName: string;
  metrics: PerformanceMetrics;
  iterations: number;
  success: boolean;
}

// Mock data interfaces
export interface MockGenerationOptions {
  count: number;
  difficulty?: DifficultyLevel;
  puzzleType?: PuzzleType;
  includeInvalid?: boolean;
}

export interface TestDataSet {
  valid: TestSudokuGrid[];
  invalid: TestSudokuGrid[];
  puzzles: TestSudokuGrid[];
  samurai: SamuraiTestGrid[];
  edgeCases: TestSudokuGrid[];
}