import { describe, it, expect } from 'vitest'
import { useSudokuGenerator } from '../../app/composables/useSudokuGenerator'
import { validSudokuGrids, invalidSudokuGrids, edgeCaseGrids } from '../fixtures/sudoku-grids'

describe('Sudoku Validation Functions', () => {
  const { isValid, isValidSolution } = useSudokuGenerator()

  describe('isValid function', () => {
    describe('Row validation', () => {
      it('should return false when number already exists in row', () => {
        const grid = Array(81).fill(0)
        grid[0] = 5 // Place 5 in position (0,0)
        
        // Try to place 5 in same row at position (0,1)
        expect(isValid(grid, 0, 1, 5)).toBe(false)
      })

      it('should return true when number does not exist in row', () => {
        const grid = Array(81).fill(0)
        grid[0] = 5 // Place 5 in position (0,0)
        
        // Try to place 3 in same row at position (0,1)
        expect(isValid(grid, 0, 1, 3)).toBe(true)
      })

      it('should handle all positions in a row correctly', () => {
        const grid = Array(81).fill(0)
        
        // Fill first row with numbers 1-8
        for (let i = 0; i < 8; i++) {
          grid[i] = i + 1
        }
        
        // Should not allow placing any number 1-8 in position (0,8)
        for (let num = 1; num <= 8; num++) {
          expect(isValid(grid, 0, 8, num)).toBe(false)
        }
        
        // Should allow placing 9 in position (0,8)
        expect(isValid(grid, 0, 8, 9)).toBe(true)
      })
    })

    describe('Column validation', () => {
      it('should return false when number already exists in column', () => {
        const grid = Array(81).fill(0)
        grid[0] = 5 // Place 5 in position (0,0)
        
        // Try to place 5 in same column at position (1,0)
        expect(isValid(grid, 1, 0, 5)).toBe(false)
      })

      it('should return true when number does not exist in column', () => {
        const grid = Array(81).fill(0)
        grid[0] = 5 // Place 5 in position (0,0)
        
        // Try to place 3 in same column at position (1,0)
        expect(isValid(grid, 1, 0, 3)).toBe(true)
      })

      it('should handle all positions in a column correctly', () => {
        const grid = Array(81).fill(0)
        
        // Fill first column with numbers 1-8
        for (let i = 0; i < 8; i++) {
          grid[i * 9] = i + 1
        }
        
        // Should not allow placing any number 1-8 in position (8,0)
        for (let num = 1; num <= 8; num++) {
          expect(isValid(grid, 8, 0, num)).toBe(false)
        }
        
        // Should allow placing 9 in position (8,0)
        expect(isValid(grid, 8, 0, 9)).toBe(true)
      })
    })

    describe('3x3 box validation', () => {
      it('should return false when number already exists in 3x3 box', () => {
        const grid = Array(81).fill(0)
        grid[0] = 5 // Place 5 in top-left corner (0,0)
        
        // Try to place 5 in same 3x3 box at position (1,1)
        expect(isValid(grid, 1, 1, 5)).toBe(false)
      })

      it('should return true when number does not exist in 3x3 box', () => {
        const grid = Array(81).fill(0)
        grid[0] = 5 // Place 5 in top-left corner (0,0)
        
        // Try to place 3 in same 3x3 box at position (1,1)
        expect(isValid(grid, 1, 1, 3)).toBe(true)
      })

      it('should correctly identify all 9 3x3 boxes', () => {
        const grid = Array(81).fill(0)
        
        // Test each 3x3 box by placing a number in the center and checking corners
        const boxCenters = [
          { row: 1, col: 1 }, // Top-left box
          { row: 1, col: 4 }, // Top-center box
          { row: 1, col: 7 }, // Top-right box
          { row: 4, col: 1 }, // Middle-left box
          { row: 4, col: 4 }, // Middle-center box
          { row: 4, col: 7 }, // Middle-right box
          { row: 7, col: 1 }, // Bottom-left box
          { row: 7, col: 4 }, // Bottom-center box
          { row: 7, col: 7 }  // Bottom-right box
        ]
        
        boxCenters.forEach(({ row, col }, index) => {
          const testGrid = Array(81).fill(0)
          testGrid[row * 9 + col] = 5
          
          // Calculate box boundaries
          const startRow = row - (row % 3)
          const startCol = col - (col % 3)
          
          // Test that 5 cannot be placed in any other position in the same box
          for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
              const testRow = startRow + i
              const testCol = startCol + j
              
              // Skip the position where 5 is already placed
              if (testRow === row && testCol === col) continue
              
              expect(isValid(testGrid, testRow, testCol, 5)).toBe(false)
            }
          }
        })
      })

      it('should allow placement in different 3x3 boxes', () => {
        const grid = Array(81).fill(0)
        grid[0] = 5 // Place 5 in top-left box (0,0)
        
        // Should allow placing 5 in top-center box (1,4) - different row and column
        expect(isValid(grid, 1, 4, 5)).toBe(true)
        
        // Should allow placing 5 in middle-left box (4,1) - different row and column
        expect(isValid(grid, 4, 1, 5)).toBe(true)
        
        // Should allow placing 5 in bottom-right box (8,8) - different row and column
        expect(isValid(grid, 8, 8, 5)).toBe(true)
      })
    })

    describe('Edge cases and boundary conditions', () => {
      it('should handle empty grid correctly', () => {
        const emptyGrid = Array(81).fill(0)
        
        // Should allow any number in any position on empty grid
        expect(isValid(emptyGrid, 0, 0, 1)).toBe(true)
        expect(isValid(emptyGrid, 4, 4, 5)).toBe(true)
        expect(isValid(emptyGrid, 8, 8, 9)).toBe(true)
      })

      it('should handle boundary positions correctly', () => {
        const grid = Array(81).fill(0)
        
        // Test corners
        expect(isValid(grid, 0, 0, 1)).toBe(true) // Top-left
        expect(isValid(grid, 0, 8, 1)).toBe(true) // Top-right
        expect(isValid(grid, 8, 0, 1)).toBe(true) // Bottom-left
        expect(isValid(grid, 8, 8, 1)).toBe(true) // Bottom-right
        
        // Test edges
        expect(isValid(grid, 0, 4, 1)).toBe(true) // Top edge
        expect(isValid(grid, 8, 4, 1)).toBe(true) // Bottom edge
        expect(isValid(grid, 4, 0, 1)).toBe(true) // Left edge
        expect(isValid(grid, 4, 8, 1)).toBe(true) // Right edge
      })

      it('should handle invalid number inputs', () => {
        const grid = Array(81).fill(0)
        
        // Numbers outside 1-9 range - the function treats 0 as empty
        // so it will return false when checking against 0 in the grid
        expect(isValid(grid, 0, 0, 10)).toBe(true) // 10 not in grid
        expect(isValid(grid, 0, 0, -1)).toBe(true) // -1 not in grid
        
        // Test with a grid that has some numbers
        grid[1] = 10 // Place invalid number 10
        expect(isValid(grid, 0, 0, 10)).toBe(false) // Should conflict with 10 in same row
      })

      it('should handle complex constraint combinations', () => {
        const grid = Array(81).fill(0)
        
        // Place 5 in position that affects row, column, and box
        grid[40] = 5 // Position (4,4) - center of grid
        
        // Should not allow 5 in same row
        expect(isValid(grid, 4, 0, 5)).toBe(false)
        expect(isValid(grid, 4, 8, 5)).toBe(false)
        
        // Should not allow 5 in same column
        expect(isValid(grid, 0, 4, 5)).toBe(false)
        expect(isValid(grid, 8, 4, 5)).toBe(false)
        
        // Should not allow 5 in same 3x3 box (center box)
        expect(isValid(grid, 3, 3, 5)).toBe(false)
        expect(isValid(grid, 5, 5, 5)).toBe(false)
        
        // Should allow 5 in positions that don't conflict
        expect(isValid(grid, 0, 0, 5)).toBe(true)
        expect(isValid(grid, 8, 8, 5)).toBe(true)
      })
    })
  })

  describe('isValidSolution function', () => {
    it('should return true for valid complete Sudoku grids', () => {
      validSudokuGrids.forEach(testGrid => {
        if (testGrid.isValid && testGrid.clueCount === 81) {
          expect(isValidSolution(testGrid.grid)).toBe(true)
        }
      })
    })

    it('should return false for invalid complete grids', () => {
      invalidSudokuGrids.forEach(testGrid => {
        if (!testGrid.isValid && testGrid.clueCount === 81) {
          expect(isValidSolution(testGrid.grid)).toBe(false)
        }
      })
    })

    it('should return false for incomplete grids', () => {
      const incompleteGrid = [...validSudokuGrids[0].grid]
      incompleteGrid[0] = 0 // Make it incomplete
      
      expect(isValidSolution(incompleteGrid)).toBe(false)
    })

    it('should return false for grids with zeros', () => {
      const gridWithZeros = Array(81).fill(0)
      expect(isValidSolution(gridWithZeros)).toBe(false)
    })

    it('should handle edge case grids correctly', () => {
      edgeCaseGrids.forEach(testGrid => {
        // Skip grids with wrong length as isValidSolution expects 81 elements
        if (testGrid.grid.length !== 81) {
          expect(() => isValidSolution(testGrid.grid)).not.toThrow()
          return
        }
        
        const result = isValidSolution(testGrid.grid)
        
        // Empty grid (all zeros) should be invalid for isValidSolution 
        // since it requires complete solutions
        if (testGrid.description === "Empty grid (all zeros)") {
          expect(result).toBe(false)
        } else {
          expect(result).toBe(testGrid.isValid)
        }
      })
    })

    it('should validate each cell against Sudoku rules', () => {
      // Create a grid that would pass basic checks but violates Sudoku rules
      const invalidGrid = [
        1, 2, 3, 4, 5, 6, 7, 8, 9,
        2, 3, 4, 5, 6, 7, 8, 9, 1,
        3, 4, 5, 6, 7, 8, 9, 1, 2,
        4, 5, 6, 7, 8, 9, 1, 2, 3,
        5, 6, 7, 8, 9, 1, 2, 3, 4,
        6, 7, 8, 9, 1, 2, 3, 4, 5,
        7, 8, 9, 1, 2, 3, 4, 5, 6,
        8, 9, 1, 2, 3, 4, 5, 6, 7,
        9, 1, 2, 3, 4, 5, 6, 7, 8
      ]
      
      // This grid has valid rows but invalid columns and boxes
      expect(isValidSolution(invalidGrid)).toBe(false)
    })
  })
})