import { describe, it, expect } from 'vitest'
import {
    validateSudokuGrid,
    isValidPlacement,
    countClues,
    compareGrids,
    generateKnownValidGrid,
    generateKnownInvalidGrid,
    createTestPuzzle,
    calculatePuzzleStats,
    cloneGrid,
    isGridComplete,
} from './sudoku-test-utils'

describe('Sudoku Test Utilities', () => {
    describe('validateSudokuGrid', () => {
        it('should validate a correct complete Sudoku grid', () => {
            const validGrid = generateKnownValidGrid()
            expect(validateSudokuGrid(validGrid)).toBe(true)
        })

        it('should reject an invalid Sudoku grid', () => {
            const invalidGrid = generateKnownInvalidGrid()
            expect(validateSudokuGrid(invalidGrid)).toBe(false)
        })

        it('should reject a grid with wrong length', () => {
            const shortGrid = Array(80).fill(0)
            expect(validateSudokuGrid(shortGrid)).toBe(false)
        })

        it('should reject a grid with invalid numbers', () => {
            const invalidGrid = Array(81).fill(10) // Numbers > 9
            expect(validateSudokuGrid(invalidGrid)).toBe(false)
        })

        it('should accept an empty grid', () => {
            const emptyGrid = Array(81).fill(0)
            expect(validateSudokuGrid(emptyGrid)).toBe(true)
        })
    })

    describe('isValidPlacement', () => {
        it('should allow valid placement in empty grid', () => {
            const emptyGrid = Array(81).fill(0)
            expect(isValidPlacement(emptyGrid, 0, 0, 5)).toBe(true)
        })

        it('should reject placement that conflicts with row', () => {
            const grid = Array(81).fill(0)
            grid[0] = 5 // Place 5 in first position
            expect(isValidPlacement(grid, 0, 1, 5)).toBe(false) // Try to place 5 in same row
        })

        it('should reject placement that conflicts with column', () => {
            const grid = Array(81).fill(0)
            grid[0] = 5 // Place 5 in first position
            expect(isValidPlacement(grid, 1, 0, 5)).toBe(false) // Try to place 5 in same column
        })

        it('should reject placement that conflicts with 3x3 box', () => {
            const grid = Array(81).fill(0)
            grid[0] = 5 // Place 5 in top-left corner
            expect(isValidPlacement(grid, 1, 1, 5)).toBe(false) // Try to place 5 in same 3x3 box
        })
    })

    describe('countClues', () => {
        it('should count non-zero cells correctly', () => {
            const grid = [1, 0, 3, 0, 5, ...Array(76).fill(0)]
            expect(countClues(grid)).toBe(3)
        })

        it('should return 0 for empty grid', () => {
            const emptyGrid = Array(81).fill(0)
            expect(countClues(emptyGrid)).toBe(0)
        })

        it('should return 81 for complete grid', () => {
            const completeGrid = generateKnownValidGrid()
            expect(countClues(completeGrid)).toBe(81)
        })
    })

    describe('compareGrids', () => {
        it('should return true for identical grids', () => {
            const grid1 = [1, 2, 3, 4, 5]
            const grid2 = [1, 2, 3, 4, 5]
            expect(compareGrids(grid1, grid2)).toBe(true)
        })

        it('should return false for different grids', () => {
            const grid1 = [1, 2, 3, 4, 5]
            const grid2 = [1, 2, 3, 4, 6]
            expect(compareGrids(grid1, grid2)).toBe(false)
        })

        it('should return false for grids of different lengths', () => {
            const grid1 = [1, 2, 3]
            const grid2 = [1, 2, 3, 4]
            expect(compareGrids(grid1, grid2)).toBe(false)
        })
    })

    describe('generateKnownValidGrid', () => {
        it('should generate a valid complete Sudoku grid', () => {
            const grid = generateKnownValidGrid()
            expect(grid).toHaveLength(81)
            expect(validateSudokuGrid(grid)).toBe(true)
            expect(countClues(grid)).toBe(81)
        })
    })

    describe('generateKnownInvalidGrid', () => {
        it('should generate an invalid Sudoku grid', () => {
            const grid = generateKnownInvalidGrid()
            expect(grid).toHaveLength(81)
            expect(validateSudokuGrid(grid)).toBe(false)
        })
    })

    describe('createTestPuzzle', () => {
        it('should create a puzzle with specified number of clues', () => {
            const solution = generateKnownValidGrid()
            const puzzle = createTestPuzzle(solution, 30)
            expect(countClues(puzzle)).toBe(30)
        })

        it('should not modify the original solution', () => {
            const solution = generateKnownValidGrid()
            const originalSolution = [...solution]
            createTestPuzzle(solution, 30)
            expect(compareGrids(solution, originalSolution)).toBe(true)
        })
    })

    describe('calculatePuzzleStats', () => {
        it('should calculate stats for empty array', () => {
            const stats = calculatePuzzleStats([])
            expect(stats).toEqual({
                totalPuzzles: 0,
                averageClues: 0,
                minClues: 0,
                maxClues: 0
            })
        })

        it('should calculate stats for regular puzzles', () => {
            // Create puzzles with known clue counts
            const puzzle1 = Array(81).fill(0)
            puzzle1.fill(1, 0, 30) // 30 clues

            const puzzle2 = Array(81).fill(0)
            puzzle2.fill(1, 0, 20) // 20 clues

            const puzzles = [
                { type: 'regular', puzzle: puzzle1 },
                { type: 'regular', puzzle: puzzle2 }
            ]
            const stats = calculatePuzzleStats(puzzles)
            expect(stats.totalPuzzles).toBe(2)
            expect(stats.averageClues).toBe(25) // (30 + 20) / 2
            expect(stats.minClues).toBe(20)
            expect(stats.maxClues).toBe(30)
        })
    })

    describe('cloneGrid', () => {
        it('should create a deep copy of a grid', () => {
            const original = [1, 2, 3, 4, 5]
            const clone = cloneGrid(original)
            expect(compareGrids(original, clone)).toBe(true)

            // Modify clone and ensure original is unchanged
            clone[0] = 99
            expect(original[0]).toBe(1)
        })
    })

    describe('isGridComplete', () => {
        it('should return true for complete grid', () => {
            const completeGrid = generateKnownValidGrid()
            expect(isGridComplete(completeGrid)).toBe(true)
        })

        it('should return false for incomplete grid', () => {
            const incompleteGrid = Array(81).fill(1)
            incompleteGrid[0] = 0
            expect(isGridComplete(incompleteGrid)).toBe(false)
        })
    })
})