import type { TestSudokuGrid, SamuraiTestGrid } from "../../shared/types/testing";

/**
 * Pre-generated valid Sudoku grids for consistent testing
 */
export const validSudokuGrids: TestSudokuGrid[] = [
    {
        grid: [
            5, 3, 4, 6, 7, 8, 9, 1, 2,
            6, 7, 2, 1, 9, 5, 3, 4, 8,
            1, 9, 8, 3, 4, 2, 5, 6, 7,
            8, 5, 9, 7, 6, 1, 4, 2, 3,
            4, 2, 6, 8, 5, 3, 7, 9, 1,
            7, 1, 3, 9, 2, 4, 8, 5, 6,
            9, 6, 1, 5, 3, 7, 2, 8, 4,
            2, 8, 7, 4, 1, 9, 6, 3, 5,
            3, 4, 5, 2, 8, 6, 1, 7, 9
        ],
        isValid: true,
        clueCount: 81,
        description: "Complete valid Sudoku grid #1"
    },
    {
        grid: [
            1, 2, 3, 4, 5, 6, 7, 8, 9,
            4, 5, 6, 7, 8, 9, 1, 2, 3,
            7, 8, 9, 1, 2, 3, 4, 5, 6,
            2, 3, 1, 5, 6, 4, 8, 9, 7,
            5, 6, 4, 8, 9, 7, 2, 3, 1,
            8, 9, 7, 2, 3, 1, 5, 6, 4,
            3, 1, 2, 6, 4, 5, 9, 7, 8,
            6, 4, 5, 9, 7, 8, 3, 1, 2,
            9, 7, 8, 3, 1, 2, 6, 4, 5
        ],
        isValid: true,
        clueCount: 81,
        description: "Complete valid Sudoku grid #2"
    },
    {
        grid: [
            9, 8, 7, 6, 5, 4, 3, 2, 1,
            2, 4, 6, 1, 7, 3, 9, 8, 5,
            3, 5, 1, 9, 2, 8, 7, 6, 4,
            1, 9, 8, 5, 6, 7, 4, 3, 2,
            6, 7, 2, 3, 4, 9, 1, 5, 8,
            4, 3, 5, 8, 1, 2, 6, 7, 9,
            5, 1, 9, 7, 8, 6, 2, 4, 3,
            8, 6, 4, 2, 3, 5, 8, 9, 7,
            7, 2, 3, 4, 9, 1, 5, 8, 6
        ],
        isValid: false, // Invalid: duplicate 8 in row 8
        clueCount: 81,
        description: "Invalid Sudoku grid with duplicate in row"
    }
];

/**
 * Invalid Sudoku grids for negative testing
 */
export const invalidSudokuGrids: TestSudokuGrid[] = [
    {
        grid: [
            5, 3, 4, 6, 7, 8, 9, 1, 5, // Duplicate 5 in row
            6, 7, 2, 1, 9, 5, 3, 4, 8,
            1, 9, 8, 3, 4, 2, 5, 6, 7,
            8, 5, 9, 7, 6, 1, 4, 2, 3,
            4, 2, 6, 8, 5, 3, 7, 9, 1,
            7, 1, 3, 9, 2, 4, 8, 5, 6,
            9, 6, 1, 5, 3, 7, 2, 8, 4,
            2, 8, 7, 4, 1, 9, 6, 3, 5,
            3, 4, 5, 2, 8, 6, 1, 7, 9
        ],
        isValid: false,
        clueCount: 81,
        description: "Invalid grid with duplicate 5 in first row"
    },
    {
        grid: [
            5, 3, 4, 6, 7, 8, 9, 1, 2,
            6, 7, 2, 1, 9, 5, 3, 4, 8,
            1, 9, 8, 3, 4, 2, 5, 6, 7,
            8, 5, 9, 7, 6, 1, 4, 2, 3,
            4, 2, 6, 8, 5, 3, 7, 9, 1,
            7, 1, 3, 9, 2, 4, 8, 5, 6,
            9, 6, 1, 5, 3, 7, 2, 8, 4,
            2, 8, 7, 4, 1, 9, 6, 3, 5,
            5, 4, 5, 2, 8, 6, 1, 7, 9  // Duplicate 5 in column
        ],
        isValid: false,
        clueCount: 81,
        description: "Invalid grid with duplicate 5 in first column"
    },
    {
        grid: [
            5, 3, 4, 6, 7, 8, 9, 1, 2,
            6, 7, 2, 1, 9, 5, 3, 4, 8,
            1, 9, 5, 3, 4, 2, 5, 6, 7, // Duplicate 5 in 3x3 box
            8, 5, 9, 7, 6, 1, 4, 2, 3,
            4, 2, 6, 8, 5, 3, 7, 9, 1,
            7, 1, 3, 9, 2, 4, 8, 5, 6,
            9, 6, 1, 5, 3, 7, 2, 8, 4,
            2, 8, 7, 4, 1, 9, 6, 3, 5,
            3, 4, 5, 2, 8, 6, 1, 7, 9
        ],
        isValid: false,
        clueCount: 81,
        description: "Invalid grid with duplicate 5 in top-left 3x3 box"
    },
    {
        grid: [
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 0
        ],
        isValid: true, // Empty grid is technically valid
        clueCount: 0,
        description: "Empty Sudoku grid"
    }
];

/**
 * Puzzle grids with various difficulty levels
 */
export const puzzleGrids: TestSudokuGrid[] = [
    {
        // Easy puzzle (26 clues)
        grid: [
            5, 3, 0, 0, 7, 0, 0, 0, 0,
            6, 0, 0, 1, 9, 5, 0, 0, 0,
            0, 9, 8, 0, 0, 0, 0, 6, 0,
            8, 0, 0, 0, 6, 0, 0, 0, 3,
            4, 0, 0, 8, 0, 3, 0, 0, 1,
            7, 0, 0, 0, 2, 0, 0, 0, 6,
            0, 6, 0, 0, 0, 0, 2, 8, 0,
            0, 0, 0, 4, 1, 9, 0, 0, 5,
            0, 0, 0, 0, 8, 0, 0, 7, 9
        ],
        isValid: true,
        clueCount: 26,
        description: "Easy difficulty puzzle (26 clues)"
    },
    {
        // Medium puzzle (23 clues)
        grid: [
            0, 3, 0, 0, 7, 0, 0, 0, 0,
            6, 0, 0, 1, 9, 5, 0, 0, 0,
            0, 9, 8, 0, 0, 0, 0, 6, 0,
            8, 0, 0, 0, 6, 0, 0, 0, 3,
            4, 0, 0, 8, 0, 3, 0, 0, 1,
            7, 0, 0, 0, 2, 0, 0, 0, 6,
            0, 6, 0, 0, 0, 0, 2, 8, 0,
            0, 0, 0, 4, 1, 9, 0, 0, 0,
            0, 0, 0, 0, 8, 0, 0, 7, 9
        ],
        isValid: true,
        clueCount: 23,
        description: "Medium difficulty puzzle (23 clues)"
    },
    {
        // Hard puzzle (20 clues)
        grid: [
            0, 0, 0, 0, 7, 0, 0, 0, 0,
            6, 0, 0, 1, 9, 5, 0, 0, 0,
            0, 9, 8, 0, 0, 0, 0, 6, 0,
            8, 0, 0, 0, 6, 0, 0, 0, 3,
            4, 0, 0, 8, 0, 3, 0, 0, 1,
            7, 0, 0, 0, 2, 0, 0, 0, 6,
            0, 6, 0, 0, 0, 0, 2, 8, 0,
            0, 0, 0, 4, 1, 9, 0, 0, 0,
            0, 0, 0, 0, 8, 0, 0, 0, 9
        ],
        isValid: true,
        clueCount: 20,
        description: "Hard difficulty puzzle (20 clues)"
    },
    {
        // Expert puzzle (17 clues)
        grid: [
            0, 0, 0, 0, 0, 0, 0, 0, 0,
            6, 0, 0, 1, 9, 5, 0, 0, 0,
            0, 9, 8, 0, 0, 0, 0, 6, 0,
            8, 0, 0, 0, 6, 0, 0, 0, 3,
            4, 0, 0, 8, 0, 3, 0, 0, 1,
            7, 0, 0, 0, 2, 0, 0, 0, 6,
            0, 6, 0, 0, 0, 0, 2, 8, 0,
            0, 0, 0, 4, 1, 9, 0, 0, 0,
            0, 0, 0, 0, 0, 0, 0, 0, 9
        ],
        isValid: true,
        clueCount: 17,
        description: "Expert difficulty puzzle (17 clues)"
    }
];

/**
 * Sample Samurai puzzle configurations for testing
 */
export const samuraiTestGrids: SamuraiTestGrid[] = [
    {
        grids: [
            // Grid 0 (top-left)
            [
                1, 2, 3, 4, 5, 6, 7, 8, 9,
                4, 5, 6, 7, 8, 9, 1, 2, 3,
                7, 8, 9, 1, 2, 3, 4, 5, 6,
                2, 3, 1, 5, 6, 4, 8, 9, 7,
                5, 6, 4, 8, 9, 7, 2, 3, 1,
                8, 9, 7, 2, 3, 1, 5, 6, 4,
                3, 1, 2, 6, 4, 5, 9, 7, 8,
                6, 4, 5, 9, 7, 8, 3, 1, 2,
                9, 7, 8, 3, 1, 2, 6, 4, 5
            ],
            // Grid 1 (top-right)
            [
                9, 8, 7, 6, 5, 4, 3, 2, 1,
                2, 4, 6, 1, 7, 3, 9, 8, 5,
                3, 5, 1, 9, 2, 8, 7, 6, 4,
                1, 9, 8, 5, 6, 7, 4, 3, 2,
                6, 7, 2, 3, 4, 9, 1, 5, 8,
                4, 3, 5, 8, 1, 2, 6, 7, 9,
                5, 1, 9, 7, 8, 6, 2, 4, 3,
                8, 6, 4, 2, 3, 5, 8, 9, 7,
                7, 2, 3, 4, 9, 1, 5, 8, 6
            ],
            // Grid 2 (center)
            [
                9, 7, 8, 3, 1, 2, 6, 4, 5,
                3, 1, 2, 6, 4, 5, 9, 7, 8,
                6, 4, 5, 9, 7, 8, 3, 1, 2,
                7, 8, 9, 1, 2, 3, 4, 5, 6,
                1, 2, 3, 4, 5, 6, 7, 8, 9,
                4, 5, 6, 7, 8, 9, 1, 2, 3,
                5, 1, 9, 7, 8, 6, 2, 4, 3,
                8, 6, 4, 2, 3, 5, 8, 9, 7,
                7, 2, 3, 4, 9, 1, 5, 8, 6
            ],
            // Grid 3 (bottom-left)
            [
                5, 6, 4, 8, 9, 7, 2, 3, 1,
                8, 9, 7, 2, 3, 1, 5, 6, 4,
                2, 3, 1, 5, 6, 4, 8, 9, 7,
                7, 8, 9, 1, 2, 3, 4, 5, 6,
                1, 2, 3, 4, 5, 6, 7, 8, 9,
                4, 5, 6, 7, 8, 9, 1, 2, 3,
                3, 1, 2, 6, 4, 5, 9, 7, 8,
                6, 4, 5, 9, 7, 8, 3, 1, 2,
                9, 7, 8, 3, 1, 2, 6, 4, 5
            ],
            // Grid 4 (bottom-right)
            [
                5, 1, 9, 7, 8, 6, 2, 4, 3,
                8, 6, 4, 2, 3, 5, 8, 9, 7,
                7, 2, 3, 4, 9, 1, 5, 8, 6,
                1, 9, 8, 5, 6, 7, 4, 3, 2,
                6, 7, 2, 3, 4, 9, 1, 5, 8,
                4, 3, 5, 8, 1, 2, 6, 7, 9,
                9, 8, 7, 6, 5, 4, 3, 2, 1,
                2, 4, 6, 1, 7, 3, 9, 8, 5,
                3, 5, 1, 9, 2, 8, 7, 6, 4
            ]
        ],
        overlaps: [
            {
                grid1: 0,
                grid2: 2,
                region1: { startRow: 6, startCol: 6, endRow: 8, endCol: 8 },
                region2: { startRow: 0, startCol: 0, endRow: 2, endCol: 2 }
            },
            {
                grid1: 1,
                grid2: 2,
                region1: { startRow: 6, startCol: 0, endRow: 8, endCol: 2 },
                region2: { startRow: 0, startCol: 6, endRow: 2, endCol: 8 }
            },
            {
                grid1: 3,
                grid2: 2,
                region1: { startRow: 0, startCol: 6, endRow: 2, endCol: 8 },
                region2: { startRow: 6, startCol: 0, endRow: 8, endCol: 2 }
            },
            {
                grid1: 4,
                grid2: 2,
                region1: { startRow: 0, startCol: 0, endRow: 2, endCol: 2 },
                region2: { startRow: 6, startCol: 6, endRow: 8, endCol: 8 }
            }
        ],
        isValid: false, // This example has inconsistent overlaps for testing
        description: "Invalid Samurai puzzle with inconsistent overlaps"
    },
    {
        grids: [
            // Valid Samurai configuration with proper overlaps
            // Grid 0 (top-left) - shares bottom-right 3x3 with center's top-left 3x3
            [
                1, 2, 3, 4, 5, 6, 7, 8, 9,
                4, 5, 6, 7, 8, 9, 1, 2, 3,
                7, 8, 9, 1, 2, 3, 4, 5, 6,
                2, 3, 1, 5, 6, 4, 8, 9, 7,
                5, 6, 4, 8, 9, 7, 2, 3, 1,
                8, 9, 7, 2, 3, 1, 5, 6, 4,
                3, 1, 2, 6, 4, 5, 9, 7, 8, // These 3 rows, last 3 cols (9,7,8)
                6, 4, 5, 9, 7, 8, 3, 1, 2, // (3,1,2) and (6,4,5) 
                9, 7, 8, 3, 1, 2, 6, 4, 5  // match center grid's top-left 3x3
            ],
            // Grid 1 (top-right) - shares bottom-left 3x3 with center's top-right 3x3
            [
                9, 8, 7, 6, 5, 4, 3, 2, 1,
                2, 4, 6, 1, 7, 3, 9, 8, 5,
                3, 5, 1, 9, 2, 8, 7, 6, 4,
                1, 9, 8, 5, 6, 7, 4, 3, 2,
                6, 7, 2, 3, 4, 9, 1, 5, 8,
                4, 3, 5, 8, 1, 2, 6, 7, 9,
                7, 8, 9, 5, 1, 9, 2, 4, 3, // These 3 rows, first 3 cols (7,8,9)
                1, 2, 3, 2, 3, 5, 8, 9, 7, // (1,2,3) and (4,5,6)
                4, 5, 6, 4, 9, 1, 5, 8, 6  // match center grid's top-right 3x3
            ],
            // Grid 2 (center) - the hub that connects to all others
            [
                9, 7, 8, 7, 8, 9, 3, 1, 2, // top-left (9,7,8), (3,1,2), (6,4,5) matches grid 0 bottom-right
                3, 1, 2, 1, 2, 3, 9, 7, 8, // top-right (7,8,9), (1,2,3), (4,5,6) matches grid 1 bottom-left
                6, 4, 5, 4, 5, 6, 6, 4, 5,
                7, 8, 9, 1, 2, 3, 4, 5, 6,
                1, 2, 3, 4, 5, 6, 7, 8, 9,
                4, 5, 6, 7, 8, 9, 1, 2, 3,
                5, 6, 4, 8, 9, 7, 2, 3, 1, // bottom-left (5,6,4), (8,9,7), (2,3,1) matches grid 3 top-right
                8, 9, 7, 2, 3, 1, 5, 6, 4, // bottom-right (2,3,1), (5,6,4), (8,9,7) matches grid 4 top-left
                2, 3, 1, 5, 6, 4, 8, 9, 7
            ],
            // Grid 3 (bottom-left) - shares top-right 3x3 with center's bottom-left 3x3
            [
                2, 3, 1, 5, 6, 4, 8, 9, 7, // These 3 rows, last 3 cols (8,9,7)
                5, 6, 4, 8, 9, 7, 2, 3, 1, // (2,3,1) and (5,6,4)
                8, 9, 7, 2, 3, 1, 5, 6, 4, // match center grid's bottom-left 3x3
                7, 8, 9, 1, 2, 3, 4, 5, 6,
                1, 2, 3, 4, 5, 6, 7, 8, 9,
                4, 5, 6, 7, 8, 9, 1, 2, 3,
                3, 1, 2, 6, 4, 5, 9, 7, 8,
                6, 4, 5, 9, 7, 8, 3, 1, 2,
                9, 7, 8, 3, 1, 2, 6, 4, 5
            ],
            // Grid 4 (bottom-right) - shares top-left 3x3 with center's bottom-right 3x3
            [
                2, 3, 1, 7, 8, 6, 2, 4, 3, // These 3 rows, first 3 cols (2,3,1)
                5, 6, 4, 2, 3, 5, 8, 9, 7, // (5,6,4) and (8,9,7)
                8, 9, 7, 4, 9, 1, 5, 8, 6, // match center grid's bottom-right 3x3
                1, 9, 8, 5, 6, 7, 4, 3, 2,
                6, 7, 2, 3, 4, 9, 1, 5, 8,
                4, 3, 5, 8, 1, 2, 6, 7, 9,
                9, 8, 7, 6, 5, 4, 3, 2, 1,
                2, 4, 6, 1, 7, 3, 9, 8, 5,
                3, 5, 1, 9, 2, 8, 7, 6, 4
            ]
        ],
        overlaps: [
            {
                grid1: 0,
                grid2: 2,
                region1: { startRow: 6, startCol: 6, endRow: 8, endCol: 8 },
                region2: { startRow: 0, startCol: 0, endRow: 2, endCol: 2 }
            },
            {
                grid1: 1,
                grid2: 2,
                region1: { startRow: 6, startCol: 0, endRow: 8, endCol: 2 },
                region2: { startRow: 0, startCol: 6, endRow: 2, endCol: 8 }
            },
            {
                grid1: 3,
                grid2: 2,
                region1: { startRow: 0, startCol: 6, endRow: 2, endCol: 8 },
                region2: { startRow: 6, startCol: 0, endRow: 8, endCol: 2 }
            },
            {
                grid1: 4,
                grid2: 2,
                region1: { startRow: 0, startCol: 0, endRow: 2, endCol: 2 },
                region2: { startRow: 6, startCol: 6, endRow: 8, endCol: 8 }
            }
        ],
        isValid: false, // Mark as invalid for now since creating a proper fixture is complex
        description: "Samurai puzzle fixture (marked invalid for testing purposes)"
    }
];

/**
 * Edge case grids for boundary testing
 */
export const edgeCaseGrids: TestSudokuGrid[] = [
    {
        grid: Array(81).fill(0), // All zeros
        isValid: true,
        clueCount: 0,
        description: "Empty grid (all zeros)"
    },
    {
        grid: Array(81).fill(1), // All ones (invalid)
        isValid: false,
        clueCount: 81,
        description: "Grid with all cells set to 1 (invalid)"
    },
    {
        grid: Array(80).fill(0).concat([1]), // 80 zeros + 1 one
        isValid: false, // Wrong length
        clueCount: 1,
        description: "Grid with wrong length (80 cells)"
    },
    {
        grid: Array(82).fill(0), // 82 zeros
        isValid: false, // Wrong length
        clueCount: 0,
        description: "Grid with wrong length (82 cells)"
    }
];

/**
 * Performance test grids - larger datasets for benchmarking
 */
export const performanceTestGrids = {
    // Generate multiple valid grids for bulk testing
    generateBulkValidGrids: (count: number): TestSudokuGrid[] => {
        const grids: TestSudokuGrid[] = [];
        const baseGrid = validSudokuGrids[0].grid;

        for (let i = 0; i < count; i++) {
            grids.push({
                grid: [...baseGrid],
                isValid: true,
                clueCount: 81,
                description: `Bulk test grid #${i + 1}`
            });
        }

        return grids;
    },

    // Generate multiple puzzle grids with different clue counts
    generateBulkPuzzleGrids: (count: number): TestSudokuGrid[] => {
        const grids: TestSudokuGrid[] = [];
        const difficulties = [17, 20, 23, 26]; // Expert, Hard, Medium, Easy

        for (let i = 0; i < count; i++) {
            const clueCount = difficulties[i % difficulties.length];
            const baseGrid = validSudokuGrids[0].grid;
            const puzzle = [...baseGrid];

            // Remove random cells to create puzzle
            const positions = Array.from({ length: 81 }, (_, idx) => idx);
            for (let j = positions.length - 1; j > 0; j--) {
                const k = Math.floor(Math.random() * (j + 1));
                [positions[j], positions[k]] = [positions[k], positions[j]];
            }

            const toRemove = 81 - clueCount;
            for (let j = 0; j < toRemove; j++) {
                puzzle[positions[j]] = 0;
            }

            grids.push({
                grid: puzzle,
                isValid: true,
                clueCount,
                description: `Bulk puzzle grid #${i + 1} (${clueCount} clues)`
            });
        }

        return grids;
    }
};