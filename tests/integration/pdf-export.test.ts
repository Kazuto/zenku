import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSudokuGenerator } from '../../app/composables/useSudokuGenerator';
import { useSettings } from '../../app/composables/useSettings';
import { usePDFExport } from '../../app/composables/usePDFExport';
import type { 
  PDFSettings, 
  SudokuPuzzle, 
  SamuraiSudokuPuzzle, 
  AnyPuzzle,
  DifficultyLevel 
} from '../../shared/types/sudoku';

describe('PDF Export Integration Tests', () => {
  let generator: ReturnType<typeof useSudokuGenerator>;
  let settings: ReturnType<typeof useSettings>;
  let pdfExport: ReturnType<typeof usePDFExport>;
  let mockPDF: any;

  beforeEach(() => {
    generator = useSudokuGenerator();
    settings = useSettings();
    pdfExport = usePDFExport();

    // Enhanced jsPDF mock for integration testing
    mockPDF = {
      addPage: vi.fn(),
      setFontSize: vi.fn(),
      text: vi.fn(),
      line: vi.fn(),
      rect: vi.fn(),
      save: vi.fn(),
      setLineWidth: vi.fn(),
      output: vi.fn(() => 'data:application/pdf;base64,mock-pdf-data'),
      getTextWidth: vi.fn().mockReturnValue(5), // Mock text width for centering calculations
      internal: {
        pageSize: {
          getWidth: vi.fn(() => 210),
          getHeight: vi.fn(() => 297)
        }
      }
    };

    // Mock jsPDF constructor
    const mockJsPDFConstructor = vi.fn(() => mockPDF);
    
    // Set up global jsPDF mock
    Object.defineProperty(globalThis, 'window', {
      value: {
        jspdf: {
          jsPDF: mockJsPDFConstructor
        }
      },
      writable: true,
      configurable: true
    });
  });

  describe('Complete PDF Generation from Puzzles to Download', () => {
    it('should generate PDF from regular Sudoku puzzles end-to-end', async () => {
      // Step 1: Generate puzzles
      settings.difficulty.value = 'medium';
      settings.puzzleCount.value = 4;
      settings.puzzleType.value = 'regular';
      settings.puzzlesPerPage.value = 2;

      const puzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        undefined,
        settings.puzzleType.value
      );

      expect(puzzles).toHaveLength(4);

      // Step 2: Create PDF settings
      const pdfSettings: PDFSettings = {
        difficulty: settings.difficulty.value,
        puzzleCount: settings.puzzleCount.value,
        puzzlesPerPage: settings.puzzlesPerPage.value,
        puzzleType: settings.puzzleType.value
      };

      // Step 3: Generate PDF
      expect(pdfExport.isExporting.value).toBe(false);
      
      const pdf = await pdfExport.generatePDF(puzzles, pdfSettings);
      
      expect(pdfExport.isExporting.value).toBe(false); // Should be reset after generation
      expect(pdf).toBeDefined();

      // Step 4: Verify PDF structure calls
      // Should have puzzle pages + solution pages
      // Note: First page is created automatically, addPage is called for additional pages
      const expectedAdditionalPages = Math.ceil(4 / 2); // 2 puzzle pages (first is automatic) + 1 solution page
      expect(mockPDF.addPage).toHaveBeenCalledTimes(expectedAdditionalPages);

      // Verify text calls for headers and puzzle numbers
      expect(mockPDF.text).toHaveBeenCalled();
      expect(mockPDF.setFontSize).toHaveBeenCalled();

      // Verify grid drawing calls (lines for grid structure)
      expect(mockPDF.line).toHaveBeenCalled();
      expect(mockPDF.setLineWidth).toHaveBeenCalled();

      // Step 5: Test download functionality
      const downloadResult = await pdfExport.downloadPDF(puzzles, pdfSettings);
      expect(downloadResult).toBe(true);
      expect(mockPDF.save).toHaveBeenCalledWith('sudoku-medium-4puzzles.pdf');
    });

    it('should generate PDF from Samurai Sudoku puzzles end-to-end', async () => {
      // Step 1: Generate Samurai puzzles
      settings.difficulty.value = 'easy';
      settings.puzzleCount.value = 2;
      settings.puzzleType.value = 'samurai';

      const puzzles = await generator.generatePuzzles(
        settings.puzzleCount.value,
        settings.currentClues.value,
        undefined,
        settings.puzzleType.value
      );

      expect(puzzles).toHaveLength(2);
      expect(puzzles[0].type).toBe('samurai');

      // Step 2: Create PDF settings
      const pdfSettings: PDFSettings = {
        difficulty: settings.difficulty.value,
        puzzleCount: settings.puzzleCount.value,
        puzzlesPerPage: 1, // Samurai is always 1 per page
        puzzleType: settings.puzzleType.value
      };

      // Step 3: Generate PDF
      const pdf = await pdfExport.generatePDF(puzzles, pdfSettings);
      expect(pdf).toBeDefined();

      // Step 4: Verify Samurai-specific PDF structure
      // Should have 2 puzzle pages + solution pages (1 per page for Samurai)
      // Note: First page is automatic, addPage called for additional pages
      expect(mockPDF.addPage).toHaveBeenCalledTimes(3); // 1 additional puzzle page + 2 solution pages

      // Verify Samurai-specific text content
      const textCalls = mockPDF.text.mock.calls;
      const hasSamuraiHeader = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Samurai Sudoku')
      );
      expect(hasSamuraiHeader).toBe(true);

      // Step 5: Test download with custom filename
      const customFilename = 'my-samurai-puzzles.pdf';
      const downloadResult = await pdfExport.downloadPDF(puzzles, pdfSettings, customFilename);
      expect(downloadResult).toBe(true);
      expect(mockPDF.save).toHaveBeenCalledWith(customFilename);
    });

    it('should handle various puzzle-per-page configurations', async () => {
      // Generate regular puzzles for testing different layouts
      const puzzles = await generator.generatePuzzles(8, 20, undefined, 'regular');
      
      const configurations = [
        { puzzlesPerPage: 1 as const, expectedLayout: { cols: 1, rows: 1, size: 160, spacing: 200 } },
        { puzzlesPerPage: 2 as const, expectedLayout: { cols: 1, rows: 2, size: 120, spacing: 140 } },
        { puzzlesPerPage: 4 as const, expectedLayout: { cols: 2, rows: 2, size: 80, spacing: 100 } }
      ];

      for (const config of configurations) {
        // Test layout calculation
        const layout = pdfExport.calculatePuzzleLayout(config.puzzlesPerPage, 'regular');
        expect(layout).toEqual(config.expectedLayout);

        // Test PDF generation with this configuration
        const pdfSettings: PDFSettings = {
          difficulty: 'medium',
          puzzleCount: 8,
          puzzlesPerPage: config.puzzlesPerPage,
          puzzleType: 'regular'
        };

        const pdf = await pdfExport.generatePDF(puzzles, pdfSettings);
        expect(pdf).toBeDefined();

        // Verify appropriate number of pages
        const expectedPuzzlePages = Math.ceil(8 / config.puzzlesPerPage);
        // Reset mock to count calls for this configuration
        mockPDF.addPage.mockClear();
        
        await pdfExport.generatePDF(puzzles, pdfSettings);
        expect(mockPDF.addPage).toHaveBeenCalledTimes(expectedPuzzlePages);
      }
    });

    it('should verify PDF contains correct puzzle and solution data', async () => {
      // Generate puzzles with known structure
      const puzzles = await generator.generatePuzzles(2, 25, undefined, 'regular');
      
      const pdfSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 2,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      // Clear previous mock calls
      mockPDF.text.mockClear();

      await pdfExport.generatePDF(puzzles, pdfSettings);

      // Verify puzzle numbers are included in PDF
      const textCalls = mockPDF.text.mock.calls;
      
      // Should have puzzle labels
      const hasPuzzle1 = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Puzzle 1')
      );
      const hasPuzzle2 = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Puzzle 2')
      );
      
      expect(hasPuzzle1).toBe(true);
      expect(hasPuzzle2).toBe(true);

      // Should have solution labels
      const hasSolution1 = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Sol 1')
      );
      const hasSolution2 = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Sol 2')
      );
      
      expect(hasSolution1).toBe(true);
      expect(hasSolution2).toBe(true);

      // Should have headers
      const hasMainHeader = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Sudoku Puzzles')
      );
      const hasSolutionHeader = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Solutions')
      );
      
      expect(hasMainHeader).toBe(true);
      expect(hasSolutionHeader).toBe(true);

      // Verify actual puzzle numbers are included
      const regularPuzzles = puzzles as SudokuPuzzle[];
      for (const puzzle of regularPuzzles) {
        // Check that non-zero puzzle values are included in text calls
        const puzzleNumbers = puzzle.puzzle.filter(cell => cell !== 0);
        const solutionNumbers = puzzle.solution.filter(cell => cell !== 0);
        
        expect(puzzleNumbers.length).toBeGreaterThan(0);
        expect(solutionNumbers.length).toBe(81); // Complete solution
        
        // At least some numbers should appear in the PDF text calls
        const hasNumbers = textCalls.some((call: any[]) => 
          call[0] && /[1-9]/.test(call[0])
        );
        expect(hasNumbers).toBe(true);
      }
    });

    it('should handle PDF preview functionality', async () => {
      const puzzles = await generator.generatePuzzles(1, 20, undefined, 'regular');
      
      const pdfSettings: PDFSettings = {
        difficulty: 'easy',
        puzzleCount: 1,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      const previewData = await pdfExport.previewPDF(puzzles, pdfSettings);
      
      expect(previewData).toBe('data:application/pdf;base64,mock-pdf-data');
      expect(mockPDF.output).toHaveBeenCalledWith('dataurlstring');
    });

    it('should estimate file sizes accurately', () => {
      const regularPuzzles: SudokuPuzzle[] = [
        { id: 1, puzzle: new Array(81).fill(0), solution: new Array(81).fill(1), createdAt: '2023-01-01', type: 'regular' },
        { id: 2, puzzle: new Array(81).fill(0), solution: new Array(81).fill(1), createdAt: '2023-01-01', type: 'regular' }
      ];

      const samuraiPuzzles: SamuraiSudokuPuzzle[] = [
        { 
          id: 1, 
          puzzle: Array(5).fill(new Array(81).fill(0)), 
          solution: Array(5).fill(new Array(81).fill(1)), 
          createdAt: '2023-01-01', 
          type: 'samurai' 
        }
      ];

      const regularSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 2,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      const samuraiSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 1,
        puzzlesPerPage: 1,
        puzzleType: 'samurai'
      };

      const regularSize = pdfExport.estimateFileSize(regularPuzzles, regularSettings);
      const samuraiSize = pdfExport.estimateFileSize(samuraiPuzzles, samuraiSettings);

      // Regular: 50 (base) + 2 * (10 + 5) = 80 KB
      expect(regularSize).toBe(80);

      // Samurai: 50 (base) + 1 * (25 + 15) = 90 KB
      expect(samuraiSize).toBe(90);

      // Samurai should be larger per puzzle
      expect(samuraiSize).toBeGreaterThan(regularSize / 2);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle PDF generation errors gracefully', async () => {
      // Mock jsPDF to throw an error
      Object.defineProperty(globalThis, 'window', {
        value: {},
        writable: true,
        configurable: true
      });

      const puzzles = await generator.generatePuzzles(1, 20, undefined, 'regular');
      
      const pdfSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 1,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      await expect(pdfExport.generatePDF(puzzles, pdfSettings))
        .rejects.toThrow('jsPDF library not loaded');

      expect(pdfExport.isExporting.value).toBe(false); // Should reset on error
    });

    it('should handle download errors gracefully', async () => {
      // Set up jsPDF mock that throws during save
      mockPDF.save.mockImplementation(() => {
        throw new Error('Save failed');
      });

      Object.defineProperty(globalThis, 'window', {
        value: {
          jspdf: {
            jsPDF: vi.fn(() => mockPDF)
          }
        },
        writable: true,
        configurable: true
      });

      const puzzles = await generator.generatePuzzles(1, 20, undefined, 'regular');
      
      const pdfSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 1,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      await expect(pdfExport.downloadPDF(puzzles, pdfSettings))
        .rejects.toThrow('Save failed');
    });

    it('should handle empty puzzle arrays', async () => {
      const emptyPuzzles: AnyPuzzle[] = [];
      
      const pdfSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 0,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      const pdf = await pdfExport.generatePDF(emptyPuzzles, pdfSettings);
      expect(pdf).toBeDefined();

      // Should still create a PDF with headers but no puzzles
      expect(mockPDF.addPage).toHaveBeenCalled(); // At least for solutions page
    });

    it('should handle malformed puzzle data', async () => {
      // Create puzzles with incomplete data
      const malformedPuzzles: AnyPuzzle[] = [
        {
          id: 1,
          puzzle: new Array(50).fill(0), // Wrong length
          solution: new Array(81).fill(1),
          createdAt: '2023-01-01',
          type: 'regular'
        } as SudokuPuzzle
      ];

      const pdfSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 1,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      // Should not crash, but handle gracefully
      const pdf = await pdfExport.generatePDF(malformedPuzzles, pdfSettings);
      expect(pdf).toBeDefined();
    });
  });

  describe('Integration with Different Difficulty Levels', () => {
    it('should generate PDFs for all difficulty levels', async () => {
      const difficulties: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];

      for (const difficulty of difficulties) {
        settings.difficulty.value = difficulty;
        settings.puzzleType.value = 'regular';

        const puzzles = await generator.generatePuzzles(
          2,
          settings.currentClues.value,
          undefined,
          'regular'
        );

        const pdfSettings: PDFSettings = {
          difficulty,
          puzzleCount: 2,
          puzzlesPerPage: 1,
          puzzleType: 'regular'
        };

        const pdf = await pdfExport.generatePDF(puzzles, pdfSettings);
        expect(pdf).toBeDefined();

        // Verify difficulty appears in headers
        const textCalls = mockPDF.text.mock.calls;
        const hasDifficultyHeader = textCalls.some((call: any[]) => 
          call[0] && call[0].toLowerCase().includes(difficulty)
        );
        expect(hasDifficultyHeader).toBe(true);

        mockPDF.text.mockClear(); // Clear for next iteration
      }
    });

    it('should generate PDFs for Samurai puzzles at all difficulty levels', async () => {
      const difficulties: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];

      for (const difficulty of difficulties) {
        settings.difficulty.value = difficulty;
        settings.puzzleType.value = 'samurai';

        const puzzles = await generator.generatePuzzles(
          1,
          settings.currentClues.value,
          undefined,
          'samurai'
        );

        const pdfSettings: PDFSettings = {
          difficulty,
          puzzleCount: 1,
          puzzlesPerPage: 1,
          puzzleType: 'samurai'
        };

        const pdf = await pdfExport.generatePDF(puzzles, pdfSettings);
        expect(pdf).toBeDefined();

        // Verify Samurai and difficulty appear in headers
        const textCalls = mockPDF.text.mock.calls;
        const hasSamuraiDifficultyHeader = textCalls.some((call: any[]) => 
          call[0] && call[0].includes('Samurai Sudoku') && call[0].toLowerCase().includes(difficulty)
        );
        expect(hasSamuraiDifficultyHeader).toBe(true);

        mockPDF.text.mockClear(); // Clear for next iteration
      }
    });
  });

  describe('Integration with Requirements', () => {
    it('should meet requirement 5.3: include both puzzles and solutions in correct format', async () => {
      const puzzles = await generator.generatePuzzles(2, 20, undefined, 'regular');
      
      const pdfSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 2,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      mockPDF.text.mockClear();
      await pdfExport.generatePDF(puzzles, pdfSettings);

      const textCalls = mockPDF.text.mock.calls;
      
      // Should have both puzzle and solution sections
      const hasPuzzleSection = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Puzzle')
      );
      const hasSolutionSection = textCalls.some((call: any[]) => 
        call[0] && call[0].includes('Solution')
      );
      
      expect(hasPuzzleSection).toBe(true);
      expect(hasSolutionSection).toBe(true);
    });

    it('should meet requirement 5.4: provide clear feedback and allow recovery', async () => {
      // Test error recovery
      const puzzles = await generator.generatePuzzles(1, 20, undefined, 'regular');
      
      const pdfSettings: PDFSettings = {
        difficulty: 'medium',
        puzzleCount: 1,
        puzzlesPerPage: 1,
        puzzleType: 'regular'
      };

      // First attempt should succeed
      const pdf1 = await pdfExport.generatePDF(puzzles, pdfSettings);
      expect(pdf1).toBeDefined();
      expect(pdfExport.isExporting.value).toBe(false);

      // Second attempt should also succeed (recovery)
      const pdf2 = await pdfExport.generatePDF(puzzles, pdfSettings);
      expect(pdf2).toBeDefined();
      expect(pdfExport.isExporting.value).toBe(false);
    });
  });
});