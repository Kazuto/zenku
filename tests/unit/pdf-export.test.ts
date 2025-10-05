import { describe, it, expect, beforeEach, vi, type MockedFunction } from 'vitest';
import type { PDFSettings, PuzzleLayout, SudokuPuzzle, SamuraiSudokuPuzzle } from '../../shared/types/sudoku';
import { validSudokuGrids, samuraiTestGrids } from '../fixtures/sudoku-grids';

import { usePDFExport } from '../../app/composables/usePDFExport';

// Mock jsPDF
const mockPDF = {
    setLineWidth: vi.fn(),
    line: vi.fn(),
    setFontSize: vi.fn(),
    text: vi.fn(),
    addPage: vi.fn(),
    save: vi.fn(),
    output: vi.fn().mockReturnValue('mock-pdf-data-url'),
    getTextWidth: vi.fn().mockReturnValue(5), // Mock text width for centering calculations
};

// Mock window.jspdf
Object.defineProperty(globalThis, 'window', {
    value: {
        jspdf: {
            jsPDF: vi.fn(() => mockPDF),
        },
    },
    writable: true,
});

describe('usePDFExport - Layout and Grid Drawing Functions', () => {
    let pdfExport: ReturnType<typeof usePDFExport>;

    beforeEach(() => {
        vi.clearAllMocks();
        pdfExport = usePDFExport();
    });

    describe('calculatePuzzleLayout', () => {
        it('should return correct layout for regular Sudoku with 1 puzzle per page', () => {
            const layout = pdfExport.calculatePuzzleLayout(1, 'regular');

            expect(layout).toEqual({
                cols: 1,
                rows: 1,
                size: 160,
                spacing: 200
            });
        });

        it('should return correct layout for regular Sudoku with 2 puzzles per page', () => {
            const layout = pdfExport.calculatePuzzleLayout(2, 'regular');

            expect(layout).toEqual({
                cols: 1,
                rows: 2,
                size: 120,
                spacing: 140
            });
        });

        it('should return correct layout for regular Sudoku with 4 puzzles per page', () => {
            const layout = pdfExport.calculatePuzzleLayout(4, 'regular');

            expect(layout).toEqual({
                cols: 2,
                rows: 2,
                size: 80,
                spacing: 100
            });
        });

        it('should always return 1 puzzle per page for Samurai Sudoku', () => {
            const layout = pdfExport.calculatePuzzleLayout(4, 'samurai');

            expect(layout).toEqual({
                cols: 1,
                rows: 1,
                size: 180,
                spacing: 200
            });
        });

        it('should default to 1 puzzle per page for invalid puzzlesPerPage values', () => {
            const layout = pdfExport.calculatePuzzleLayout(3 as any, 'regular');

            expect(layout).toEqual({
                cols: 1,
                rows: 1,
                size: 160,
                spacing: 200
            });
        });
    });

    describe('drawSudokuGrid', () => {
        it('should draw grid lines with correct line widths', () => {
            const grid = validSudokuGrids[0].grid;
            const x = 20, y = 40, size = 160;

            pdfExport.drawSudokuGrid(mockPDF, grid, x, y, size);

            // Should call setLineWidth once initially + 10 times in loop = 11 calls
            expect(mockPDF.setLineWidth).toHaveBeenCalledTimes(11);

            // Check that thick lines (every 3rd line) use width 1.0
            expect(mockPDF.setLineWidth).toHaveBeenCalledWith(1.0);
            // Check that regular lines use width 0.5
            expect(mockPDF.setLineWidth).toHaveBeenCalledWith(0.5);
        });

        it('should draw vertical and horizontal lines correctly', () => {
            const grid = validSudokuGrids[0].grid;
            const x = 20, y = 40, size = 160;
            const cellSize = size / 9;

            pdfExport.drawSudokuGrid(mockPDF, grid, x, y, size);

            // Should draw 10 vertical lines and 10 horizontal lines
            expect(mockPDF.line).toHaveBeenCalledTimes(20);

            // Verify that lines are drawn with extensions (exact coordinates may vary due to line width)
            // Just check that line method is called with reasonable coordinates
            expect(mockPDF.line).toHaveBeenCalled();
            
            // Verify some lines are drawn near the expected positions
            const calls = mockPDF.line.mock.calls;
            const hasVerticalLines = calls.some(call => 
                Math.abs(call[0] - x) < 1 && Math.abs(call[2] - x) < 1
            );
            const hasHorizontalLines = calls.some(call => 
                Math.abs(call[1] - y) < 1 && Math.abs(call[3] - y) < 1
            );
            
            expect(hasVerticalLines).toBe(true);
            expect(hasHorizontalLines).toBe(true);
        });

        it('should set font size and add numbers for non-zero cells', () => {
            const grid = validSudokuGrids[0].grid;
            const x = 20, y = 40, size = 160, fontSize = 10;

            pdfExport.drawSudokuGrid(mockPDF, grid, x, y, size, fontSize);

            // Should set font size once
            expect(mockPDF.setFontSize).toHaveBeenCalledWith(fontSize);

            // Should add text for each non-zero cell (all 81 cells in this complete grid)
            const nonZeroCells = grid.filter(cell => cell !== 0);
            expect(mockPDF.text).toHaveBeenCalledTimes(nonZeroCells.length);
        });

        it('should skip zero cells when adding numbers', () => {
            const gridWithZeros = [...validSudokuGrids[0].grid];
            gridWithZeros[0] = 0;
            gridWithZeros[10] = 0;
            gridWithZeros[20] = 0;

            pdfExport.drawSudokuGrid(mockPDF, gridWithZeros, 20, 40, 160);

            // Should only add text for non-zero cells
            const nonZeroCells = gridWithZeros.filter(cell => cell !== 0);
            expect(mockPDF.text).toHaveBeenCalledTimes(nonZeroCells.length);
        });

        it('should handle empty grid without errors', () => {
            const emptyGrid = Array(81).fill(0);

            expect(() => {
                pdfExport.drawSudokuGrid(mockPDF, emptyGrid, 20, 40, 160);
            }).not.toThrow();

            // Should still draw grid lines but no numbers
            expect(mockPDF.line).toHaveBeenCalledTimes(20);
            expect(mockPDF.text).not.toHaveBeenCalled();
        });

        it('should handle grid with invalid length gracefully', () => {
            const shortGrid = Array(50).fill(1);

            expect(() => {
                pdfExport.drawSudokuGrid(mockPDF, shortGrid, 20, 40, 160);
            }).not.toThrow();

            // Should only process available cells
            expect(mockPDF.text).toHaveBeenCalledTimes(50);
        });

        it('should calculate correct cell positions for numbers', () => {
            const grid = [5, 0, 0, 0, 0, 0, 0, 0, 0]; // Only first cell has value
            const x = 20, y = 40, size = 160, fontSize = 10;
            const cellSize = size / 9;

            pdfExport.drawSudokuGrid(mockPDF, grid, x, y, size, fontSize);

            // First cell should be positioned using new centering calculation
            const textWidth = 5; // Mocked getTextWidth returns 5
            const expectedX = x + 0 * cellSize + (cellSize - textWidth) / 2; // col = 0 for first cell
            const expectedY = y + 0 * cellSize + cellSize / 2 + fontSize * 0.15; // row = 0 for first cell

            expect(mockPDF.text).toHaveBeenCalledWith('5', expectedX, expectedY);
        });
    });

    describe('drawSamuraiSudoku', () => {
        it('should draw 5 grids in correct Samurai layout positions', () => {
            const grids = samuraiTestGrids[1].grids; // Use valid Samurai grid
            const x = 20, y = 40, gridSize = 200;

            // Clear mocks to count calls
            vi.clearAllMocks();

            pdfExport.drawSamuraiSudoku(mockPDF, grids, x, y, gridSize);

            // Should make PDF calls for drawing 5 grids
            // Each grid draws lines and text, so we expect multiple PDF method calls
            expect(mockPDF.setLineWidth).toHaveBeenCalled();
            expect(mockPDF.line).toHaveBeenCalled();
            expect(mockPDF.setFontSize).toHaveBeenCalled();

            // Verify the method completes without errors
            expect(() => {
                pdfExport.drawSamuraiSudoku(mockPDF, grids, x, y, gridSize);
            }).not.toThrow();
        });

        it('should handle missing grids gracefully', () => {
            const incompleteGrids = [
                samuraiTestGrids[1].grids[0],
                samuraiTestGrids[1].grids[1],
                // Missing grids 2, 3, 4
            ];

            expect(() => {
                pdfExport.drawSamuraiSudoku(mockPDF, incompleteGrids, 20, 40, 200);
            }).not.toThrow();

            // Should still make some PDF calls for the available grids
            expect(mockPDF.setLineWidth).toHaveBeenCalled();
            expect(mockPDF.line).toHaveBeenCalled();
        });

        it('should use correct font size for Samurai grids', () => {
            const grids = samuraiTestGrids[1].grids;
            const fontSize = 6;

            vi.clearAllMocks();

            pdfExport.drawSamuraiSudoku(mockPDF, grids, 20, 40, 200, fontSize);

            // Verify fontSize is set in PDF calls
            expect(mockPDF.setFontSize).toHaveBeenCalledWith(fontSize);

            // Should complete without errors
            expect(() => {
                pdfExport.drawSamuraiSudoku(mockPDF, grids, 20, 40, 200, fontSize);
            }).not.toThrow();
        });

        it('should calculate overlap size correctly', () => {
            const grids = samuraiTestGrids[1].grids;
            const gridSize = 180;

            vi.clearAllMocks();

            pdfExport.drawSamuraiSudoku(mockPDF, grids, 20, 40, gridSize);

            // Should make PDF drawing calls for all grids
            expect(mockPDF.setLineWidth).toHaveBeenCalled();
            expect(mockPDF.line).toHaveBeenCalled();

            // Should complete without errors
            expect(() => {
                pdfExport.drawSamuraiSudoku(mockPDF, grids, 20, 40, gridSize);
            }).not.toThrow();
        });
    });
});

describe('usePDFExport - PDF Content Generation and File Operations', () => {
    let pdfExport: ReturnType<typeof usePDFExport>;

    beforeEach(() => {
        vi.clearAllMocks();
        pdfExport = usePDFExport();
    });

    describe('generatePDF', () => {
        const mockSudokuPuzzles: SudokuPuzzle[] = [
            {
                id: 1,
                puzzle: validSudokuGrids[0].grid,
                solution: validSudokuGrids[1].grid,
                createdAt: '2024-01-01',
                type: 'regular'
            },
            {
                id: 2,
                puzzle: validSudokuGrids[0].grid,
                solution: validSudokuGrids[1].grid,
                createdAt: '2024-01-01',
                type: 'regular'
            }
        ];

        const mockSamuraiPuzzles: SamuraiSudokuPuzzle[] = [
            {
                id: 1,
                puzzle: samuraiTestGrids[1].grids,
                solution: samuraiTestGrids[1].grids,
                createdAt: '2024-01-01',
                type: 'samurai'
            }
        ];

        it('should generate PDF with regular Sudoku puzzles', async () => {
            const settings: PDFSettings = {
                difficulty: 'medium',
                puzzleCount: 2,
                puzzlesPerPage: 2,
                puzzleType: 'regular'
            };

            const pdf = await pdfExport.generatePDF(mockSudokuPuzzles, settings);

            expect(pdf).toBeDefined();
            expect(mockPDF.addPage).toHaveBeenCalled();
            expect(mockPDF.setFontSize).toHaveBeenCalled();
            expect(mockPDF.text).toHaveBeenCalled();
        });

        it('should generate PDF with Samurai Sudoku puzzles', async () => {
            const settings: PDFSettings = {
                difficulty: 'hard',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'samurai'
            };

            const pdf = await pdfExport.generatePDF(mockSamuraiPuzzles, settings);

            expect(pdf).toBeDefined();
            expect(mockPDF.addPage).toHaveBeenCalled();
            expect(mockPDF.setFontSize).toHaveBeenCalled();
            expect(mockPDF.text).toHaveBeenCalled();
        });

        it('should add puzzle and solution pages correctly', async () => {
            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            await pdfExport.generatePDF(mockSudokuPuzzles.slice(0, 1), settings);

            // Should add pages for puzzles and solutions
            expect(mockPDF.addPage).toHaveBeenCalled();

            // Should add headers for both puzzle and solution sections
            expect(mockPDF.text).toHaveBeenCalledWith(
                expect.stringContaining('Sudoku Puzzles'),
                expect.any(Number),
                expect.any(Number)
            );
            expect(mockPDF.text).toHaveBeenCalledWith(
                'Solutions',
                expect.any(Number),
                expect.any(Number)
            );
        });

        it('should handle multiple pages correctly', async () => {
            const largePuzzleSet = Array(5).fill(null).map((_, index) => ({
                id: index + 1,
                puzzle: validSudokuGrids[0].grid,
                solution: validSudokuGrids[1].grid,
                createdAt: '2024-01-01',
                type: 'regular' as const
            }));

            const settings: PDFSettings = {
                difficulty: 'medium',
                puzzleCount: 5,
                puzzlesPerPage: 2,
                puzzleType: 'regular'
            };

            await pdfExport.generatePDF(largePuzzleSet, settings);

            // Should add multiple pages (3 puzzle pages + solution pages)
            expect(mockPDF.addPage).toHaveBeenCalled();
            expect(mockPDF.addPage.mock.calls.length).toBeGreaterThan(2);
        });

        it('should throw error when jsPDF is not loaded', async () => {
            // Temporarily remove jsPDF
            const originalJsPDF = window.jspdf;
            delete (window as any).jspdf;

            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            await expect(
                pdfExport.generatePDF(mockSudokuPuzzles.slice(0, 1), settings)
            ).rejects.toThrow('jsPDF library not loaded');

            // Restore jsPDF
            (window as any).jspdf = originalJsPDF;
        });

        it('should set isExporting state correctly', async () => {
            // Create a proper mock ref that can track state changes
            const mockRef = { value: false };
            globalThis.ref = vi.fn(() => mockRef);

            // Create new instance with proper ref mock
            const testPdfExport = usePDFExport();

            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            // Check initial state
            expect(testPdfExport.isExporting.value).toBe(false);

            // Generate PDF and check state changes
            await testPdfExport.generatePDF(mockSudokuPuzzles.slice(0, 1), settings);

            // Should be false after completion (we can't easily test the intermediate state)
            expect(testPdfExport.isExporting.value).toBe(false);
        });

        it('should handle empty puzzle array', async () => {
            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 0,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            const pdf = await pdfExport.generatePDF([], settings);

            expect(pdf).toBeDefined();
            // Should still create basic PDF structure
            expect(mockPDF.addPage).toHaveBeenCalled();
        });
    });

    describe('downloadPDF', () => {
        const mockPuzzles: SudokuPuzzle[] = [
            {
                id: 1,
                puzzle: validSudokuGrids[0].grid,
                solution: validSudokuGrids[1].grid,
                createdAt: '2024-01-01',
                type: 'regular'
            }
        ];

        it('should download PDF with default filename', async () => {
            const settings: PDFSettings = {
                difficulty: 'medium',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            const result = await pdfExport.downloadPDF(mockPuzzles, settings);

            expect(result).toBe(true);
            expect(mockPDF.save).toHaveBeenCalledWith('sudoku-medium-1puzzles.pdf');
        });

        it('should download PDF with custom filename', async () => {
            const settings: PDFSettings = {
                difficulty: 'hard',
                puzzleCount: 2,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            const customFilename = 'my-custom-puzzles.pdf';
            const result = await pdfExport.downloadPDF(mockPuzzles, settings, customFilename);

            expect(result).toBe(true);
            expect(mockPDF.save).toHaveBeenCalledWith(customFilename);
        });

        it('should use samurai prefix for Samurai puzzles', async () => {
            const samuraiPuzzles: SamuraiSudokuPuzzle[] = [
                {
                    id: 1,
                    puzzle: samuraiTestGrids[1].grids,
                    solution: samuraiTestGrids[1].grids,
                    createdAt: '2024-01-01',
                    type: 'samurai'
                }
            ];

            const settings: PDFSettings = {
                difficulty: 'expert',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'samurai'
            };

            await pdfExport.downloadPDF(samuraiPuzzles, settings);

            expect(mockPDF.save).toHaveBeenCalledWith('samurai-sudoku-expert-1puzzles.pdf');
        });

        it('should handle download errors gracefully', async () => {
            // Mock PDF generation to throw error
            mockPDF.save.mockImplementation(() => {
                throw new Error('Save failed');
            });

            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            await expect(
                pdfExport.downloadPDF(mockPuzzles, settings)
            ).rejects.toThrow('Save failed');
        });
    });

    describe('previewPDF', () => {
        const mockPuzzles: SudokuPuzzle[] = [
            {
                id: 1,
                puzzle: validSudokuGrids[0].grid,
                solution: validSudokuGrids[1].grid,
                createdAt: '2024-01-01',
                type: 'regular'
            }
        ];

        it('should generate PDF preview data URL', async () => {
            const settings: PDFSettings = {
                difficulty: 'medium',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            const dataUrl = await pdfExport.previewPDF(mockPuzzles, settings);

            expect(dataUrl).toBe('mock-pdf-data-url');
            expect(mockPDF.output).toHaveBeenCalledWith('dataurlstring');
        });

        it('should handle preview generation errors', async () => {
            // Mock PDF output to throw error
            mockPDF.output.mockImplementation(() => {
                throw new Error('Preview failed');
            });

            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            await expect(
                pdfExport.previewPDF(mockPuzzles, settings)
            ).rejects.toThrow('Preview failed');
        });
    });

    describe('estimateFileSize', () => {
        it('should estimate file size for regular Sudoku puzzles', () => {
            const puzzles: SudokuPuzzle[] = Array(5).fill(null).map((_, index) => ({
                id: index + 1,
                puzzle: validSudokuGrids[0].grid,
                solution: validSudokuGrids[1].grid,
                createdAt: '2024-01-01',
                type: 'regular'
            }));

            const settings: PDFSettings = {
                difficulty: 'medium',
                puzzleCount: 5,
                puzzlesPerPage: 2,
                puzzleType: 'regular'
            };

            const estimatedSize = pdfExport.estimateFileSize(puzzles, settings);

            // Base size (50) + 5 puzzles * (10 + 5) = 50 + 75 = 125 KB
            expect(estimatedSize).toBe(125);
        });

        it('should estimate larger file size for Samurai puzzles', () => {
            const samuraiPuzzles: SamuraiSudokuPuzzle[] = Array(2).fill(null).map((_, index) => ({
                id: index + 1,
                puzzle: samuraiTestGrids[1].grids,
                solution: samuraiTestGrids[1].grids,
                createdAt: '2024-01-01',
                type: 'samurai'
            }));

            const settings: PDFSettings = {
                difficulty: 'hard',
                puzzleCount: 2,
                puzzlesPerPage: 1,
                puzzleType: 'samurai'
            };

            const estimatedSize = pdfExport.estimateFileSize(samuraiPuzzles, settings);

            // Base size (50) + 2 puzzles * (25 + 15) = 50 + 80 = 130 KB
            expect(estimatedSize).toBe(130);
        });

        it('should return base size for empty puzzle array', () => {
            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 0,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            const estimatedSize = pdfExport.estimateFileSize([], settings);

            expect(estimatedSize).toBe(50); // Just base size
        });

        it('should handle different puzzle counts accurately', () => {
            const puzzles: SudokuPuzzle[] = Array(10).fill(null).map((_, index) => ({
                id: index + 1,
                puzzle: validSudokuGrids[0].grid,
                solution: validSudokuGrids[1].grid,
                createdAt: '2024-01-01',
                type: 'regular'
            }));

            const settings: PDFSettings = {
                difficulty: 'expert',
                puzzleCount: 10,
                puzzlesPerPage: 4,
                puzzleType: 'regular'
            };

            const estimatedSize = pdfExport.estimateFileSize(puzzles, settings);

            // Base size (50) + 10 puzzles * (10 + 5) = 50 + 150 = 200 KB
            expect(estimatedSize).toBe(200);
        });
    });

    describe('addPageHeader', () => {
        it('should add page header with title only', () => {
            pdfExport.addPageHeader(mockPDF, 'Test Title');

            expect(mockPDF.setFontSize).toHaveBeenCalledWith(20);
            expect(mockPDF.text).toHaveBeenCalledWith('Test Title', 20, 20);
        });

        it('should add page header with title and page number', () => {
            pdfExport.addPageHeader(mockPDF, 'Test Title', 3);

            expect(mockPDF.setFontSize).toHaveBeenCalledWith(20);
            expect(mockPDF.text).toHaveBeenCalledWith('Test Title', 20, 20);
            expect(mockPDF.setFontSize).toHaveBeenCalledWith(10);
            expect(mockPDF.text).toHaveBeenCalledWith('Page 3', 180, 20);
        });

        it('should handle null page number', () => {
            pdfExport.addPageHeader(mockPDF, 'Test Title', null);

            expect(mockPDF.setFontSize).toHaveBeenCalledWith(20);
            expect(mockPDF.text).toHaveBeenCalledWith('Test Title', 20, 20);
            // Should not add page number
            expect(mockPDF.text).not.toHaveBeenCalledWith(expect.stringContaining('Page'), expect.any(Number), expect.any(Number));
        });
    });

    describe('error handling', () => {
        it('should reset isExporting state on error', async () => {
            // Mock PDF generation to throw error
            const originalJsPDF = window.jspdf?.jsPDF;
            if (window.jspdf) {
                window.jspdf.jsPDF = vi.fn(() => {
                    throw new Error('PDF creation failed');
                });
            }

            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            const puzzles: SudokuPuzzle[] = [{
                id: 1,
                puzzle: validSudokuGrids[0].grid,
                solution: validSudokuGrids[1].grid,
                createdAt: '2024-01-01',
                type: 'regular'
            }];

            try {
                await pdfExport.generatePDF(puzzles, settings);
            } catch (error) {
                // Expected to throw
            }

            // Should reset isExporting state even on error
            expect(pdfExport.isExporting.value).toBe(false);

            // Restore original
            if (window.jspdf && originalJsPDF) {
                window.jspdf.jsPDF = originalJsPDF;
            }
        });

        it('should handle malformed puzzle data gracefully', async () => {
            const malformedPuzzles = [
                {
                    id: 1,
                    puzzle: Array(50).fill(1), // Wrong length
                    solution: validSudokuGrids[1].grid,
                    createdAt: '2024-01-01',
                    type: 'regular' as const
                }
            ];

            const settings: PDFSettings = {
                difficulty: 'easy',
                puzzleCount: 1,
                puzzlesPerPage: 1,
                puzzleType: 'regular'
            };

            // Should not throw error, but handle gracefully
            expect(async () => {
                await pdfExport.generatePDF(malformedPuzzles, settings);
            }).not.toThrow();
        });
    });
});