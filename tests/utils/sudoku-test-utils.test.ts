import { describe, it, expect } from 'vitest'
import {
    validateSudokuGrid,
    isValidPlacement,
    countClues,
    countSamuraiClues,
    compareGrids,
    compareSamuraiGrids,
    generateKnownValidGrid,
    generateKnownInvalidGrid,
    createTestPuzzle,
    validateSamuraiOverlaps,
    validateSamuraiIndividualGrids,
    validateSamuraiPuzzle,
    calculatePuzzleStats,
    cloneGrid,
    cloneSamuraiGrids,
    isGridComplete,
    areSamuraiGridsComplete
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

    describe('countSamuraiClues', () => {
        it('should count clues across multiple grids', () => {
            const grids = [
                Array(81).fill(1), // 81 clues
                Array(81).fill(0), // 0 clues
                [1, 2, 3, ...Array(78).fill(0)] // 3 clues
            ]
            expect(countSamuraiClues(grids)).toBe(84)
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

    describe('compareSamuraiGrids', () => {
        it('should return true for identical Samurai grids', () => {
            const grids1 = [[1, 2, 3], [4, 5, 6]]
            const grids2 = [[1, 2, 3], [4, 5, 6]]
            expect(compareSamuraiGrids(grids1, grids2)).toBe(true)
        })

        it('should return false for different Samurai grids', () => {
            const grids1 = [[1, 2, 3], [4, 5, 6]]
            const grids2 = [[1, 2, 3], [4, 5, 7]]
            expect(compareSamuraiGrids(grids1, grids2)).toBe(false)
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

    describe('validateSamuraiOverlaps', () => {
        it('should reject grids with wrong number of grids', () => {
            const grids = [Array(81).fill(1), Array(81).fill(2)] // Only 2 grids instead of 5
            expect(validateSamuraiOverlaps(grids)).toBe(false)
        })

        it('should validate proper overlap structure', () => {
            // Create 5 grids with proper overlaps
            const grids = [
                Array(81).fill(1), // top-left
                Array(81).fill(2), // top-right  
                Array(81).fill(3), // center
                Array(81).fill(4), // bottom-left
                Array(81).fill(5)  // bottom-right
            ]

            // Set up proper overlaps manually for this test
            // All overlaps need to match the center grid values

            // Top-left (0) to Center (2): bottom-right of 0 = top-left of 2
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    const centerPos = i * 9 + j // top-left of center
                    const topLeftPos = (i + 6) * 9 + (j + 6) // bottom-right of top-left
                    grids[0][topLeftPos] = grids[2][centerPos]
                }
            }

            // Top-right (1) to Center (2): bottom-left of 1 = top-right of 2  
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    const centerPos = i * 9 + (j + 6) // top-right of center
                    const topRightPos = (i + 6) * 9 + j // bottom-left of top-right
                    grids[1][topRightPos] = grids[2][centerPos]
                }
            }

            // Bottom-left (3) to Center (2): top-right of 3 = bottom-left of 2
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    const centerPos = (i + 6) * 9 + j // bottom-left of center
                    const bottomLeftPos = i * 9 + (j + 6) // top-right of bottom-left
                    grids[3][bottomLeftPos] = grids[2][centerPos]
                }
            }

            // Bottom-right (4) to Center (2): top-left of 4 = bottom-right of 2
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    const centerPos = (i + 6) * 9 + (j + 6) // bottom-right of center
                    const bottomRightPos = i * 9 + j // top-left of bottom-right
                    grids[4][bottomRightPos] = grids[2][centerPos]
                }
            }

            expect(validateSamuraiOverlaps(grids)).toBe(true)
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

    describe('cloneSamuraiGrids', () => {
        it('should create a deep copy of Samurai grids', () => {
            const original = [[1, 2, 3], [4, 5, 6]]
            const clone = cloneSamuraiGrids(original)
            expect(compareSamuraiGrids(original, clone)).toBe(true)

            // Modify clone and ensure original is unchanged
            clone[0][0] = 99
            expect(original[0][0]).toBe(1)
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

    describe('areSamuraiGridsComplete', () => {
        it('should return true when all grids are complete', () => {
            const grids = [
                Array(81).fill(1),
                Array(81).fill(2),
                Array(81).fill(3)
            ]
            expect(areSamuraiGridsComplete(grids)).toBe(true)
        })

        it('should return false when any grid is incomplete', () => {
            const grids = [
                Array(81).fill(1),
                Array(81).fill(0), // incomplete
                Array(81).fill(3)
            ]
            expect(areSamuraiGridsComplete(grids)).toBe(false)
        })
    })
})