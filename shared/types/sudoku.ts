/**
 * Core Sudoku types and interfaces
 * Centralized type definitions for the entire application
 */

// Basic types
export type DifficultyLevel = "expert" | "hard" | "medium" | "easy";
export type PuzzleType = "regular" | "samurai";

// Settings interfaces
export interface DifficultySettings {
  expert: number;
  hard: number;
  medium: number;
  easy: number;
}

// Puzzle interfaces
export interface SudokuPuzzle {
  id: number;
  puzzle: number[];
  solution: number[];
  createdAt: string;
  type: "regular";
}

export interface SamuraiSudokuPuzzle {
  id: number;
  puzzle: number[][]; // 5 grids of 81 numbers each
  solution: number[][]; // 5 grids of 81 numbers each
  createdAt: string;
  type: "samurai";
}

export type AnyPuzzle = SudokuPuzzle | SamuraiSudokuPuzzle;

// Statistics interface
export interface PuzzleStats {
  totalPuzzles: number;
  averageClues: number;
  createdAt?: string;
}

// PDF Export interfaces
export interface PDFSettings {
  difficulty: DifficultyLevel;
  puzzleCount: number;
  puzzlesPerPage: 1 | 2 | 4;
  puzzleType: PuzzleType;
}

export interface PuzzleLayout {
  cols: number;
  rows: number;
  size: number;
  spacing: number;
}