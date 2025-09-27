import type { DifficultyLevel } from "./useSettings";
import type { SudokuPuzzle } from "./useSudokuGenerator";

export interface PDFSettings {
  difficulty: DifficultyLevel;
  puzzleCount: number;
  puzzlesPerPage: 1 | 2 | 4 | 6;
}

export interface PuzzleLayout {
  cols: number;
  rows: number;
  size: number;
  spacing: number;
}

// Extend jsPDF type for better TypeScript support
declare global {
  interface Window {
    jspdf?: {
      jsPDF: new () => any;
    };
  }
}

export const usePDFExport = () => {
  const isExporting = ref<boolean>(false);

  // Draw a single Sudoku grid in PDF with proper type safety
  const drawSudokuGrid = (
    pdf: any,
    grid: number[],
    x: number,
    y: number,
    size: number,
    fontSize: number = 10,
  ): void => {
    const cellSize = size / 9;

    // Draw grid lines
    pdf.setLineWidth(0.5);
    for (let i = 0; i <= 9; i++) {
      const lineWidth = i % 3 === 0 ? 1.5 : 0.5;
      pdf.setLineWidth(lineWidth);

      // Vertical lines
      pdf.line(x + i * cellSize, y, x + i * cellSize, y + size);
      // Horizontal lines
      pdf.line(x, y + i * cellSize, x + size, y + i * cellSize);
    }

    // Add numbers with proper null checking
    pdf.setFontSize(fontSize);
    for (let i = 0; i < 81 && i < grid.length; i++) {
      const cellValue = grid[i];
      if (cellValue !== undefined && cellValue !== 0) {
        const row = Math.floor(i / 9);
        const col = i % 9;
        const cellX = x + col * cellSize + cellSize / 2 - 2;
        const cellY = y + row * cellSize + cellSize / 2 + 2;
        pdf.text(cellValue.toString(), cellX, cellY);
      }
    }
  };

  // Add header to PDF page
  const addPageHeader = (
    pdf: any,
    title: string,
    pageNumber?: number | null,
  ): void => {
    pdf.setFontSize(20);
    pdf.text(title, 20, 20);

    if (pageNumber) {
      pdf.setFontSize(10);
      pdf.text(`Page ${pageNumber}`, 180, 20);
    }
  };

  // Calculate optimal layout for puzzles per page
  const calculatePuzzleLayout = (puzzlesPerPage: number): PuzzleLayout => {
    switch (puzzlesPerPage) {
      case 1:
        return { cols: 1, rows: 1, size: 160, spacing: 200 };
      case 2:
        return { cols: 1, rows: 2, size: 120, spacing: 140 };
      case 4:
        return { cols: 2, rows: 2, size: 80, spacing: 100 };
      case 6:
        return { cols: 2, rows: 3, size: 70, spacing: 80 };
      default:
        return { cols: 1, rows: 1, size: 160, spacing: 200 };
    }
  };

  // Generate PDF with puzzles and solutions
  const generatePDF = async (
    puzzles: SudokuPuzzle[],
    settings: PDFSettings,
  ): Promise<any> => {
    if (!window.jspdf) {
      throw new Error("jsPDF library not loaded");
    }

    isExporting.value = true;

    try {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF();
      const layout = calculatePuzzleLayout(settings.puzzlesPerPage);

      let currentPage = 1;
      let puzzleIndex = 0;

      // Add puzzles section with proper bounds checking
      while (puzzleIndex < puzzles.length) {
        if (currentPage > 1) pdf.addPage();

        addPageHeader(
          pdf,
          `Sudoku Puzzles - ${settings.difficulty.charAt(0).toUpperCase() + settings.difficulty.slice(1)} Level`,
          Math.ceil((puzzleIndex + 1) / settings.puzzlesPerPage),
        );

        const puzzlesOnThisPage = Math.min(
          settings.puzzlesPerPage,
          puzzles.length - puzzleIndex,
        );

        for (let p = 0; p < puzzlesOnThisPage; p++) {
          const currentPuzzle = puzzles[puzzleIndex + p];

          // Add proper null checking for currentPuzzle
          if (currentPuzzle && currentPuzzle.puzzle) {
            // Calculate position based on layout
            const col = p % layout.cols;
            const row = Math.floor(p / layout.cols);
            const x = 20 + col * layout.spacing;
            const y = 40 + row * layout.spacing;

            drawSudokuGrid(pdf, currentPuzzle.puzzle, x, y, layout.size);

            pdf.setFontSize(12);
            pdf.text(`Puzzle ${puzzleIndex + p + 1}`, x, y - 5);
          }
        }

        puzzleIndex += puzzlesOnThisPage;
        currentPage++;
      }

      // Add solutions section
      addSolutionsPages(pdf, puzzles);

      return pdf;
    } finally {
      isExporting.value = false;
    }
  };

  // Add solutions pages with compact layout and proper type safety
  const addSolutionsPages = (pdf: any, puzzles: SudokuPuzzle[]): void => {
    pdf.addPage();
    addPageHeader(pdf, "Solutions");

    let solutionIndex = 0;
    let solutionPage = 1;

    while (solutionIndex < puzzles.length) {
      if (solutionPage > 1) {
        pdf.addPage();
        addPageHeader(pdf, "Solutions", solutionPage);
      }

      // 3 solutions per row, 4 rows per page
      const solutionsPerRow = 3;
      const rowsPerPage = 4;

      for (
        let row = 0;
        row < rowsPerPage && solutionIndex < puzzles.length;
        row++
      ) {
        for (
          let col = 0;
          col < solutionsPerRow && solutionIndex < puzzles.length;
          col++
        ) {
          const x = 20 + col * 60;
          const y = 40 + row * 60;

          const currentSolution = puzzles[solutionIndex];
          // Add proper null checking for solution
          if (currentSolution && currentSolution.solution) {
            drawSudokuGrid(pdf, currentSolution.solution, x, y, 50, 6);

            pdf.setFontSize(8);
            pdf.text(`Sol ${solutionIndex + 1}`, x, y - 2);
          }

          solutionIndex++;
        }
      }

      solutionPage++;
    }
  };

  // Download PDF with given filename
  const downloadPDF = async (
    puzzles: SudokuPuzzle[],
    settings: PDFSettings,
    customFilename?: string | null,
  ): Promise<boolean> => {
    try {
      const pdf = await generatePDF(puzzles, settings);
      const filename =
        customFilename ||
        `sudoku-${settings.difficulty}-${settings.puzzleCount}puzzles.pdf`;
      pdf.save(filename);
      return true;
    } catch (error) {
      console.error("Error generating PDF:", error);
      throw error;
    }
  };

  // Preview PDF (returns base64 data URL)
  const previewPDF = async (
    puzzles: SudokuPuzzle[],
    settings: PDFSettings,
  ): Promise<string> => {
    try {
      const pdf = await generatePDF(puzzles, settings);
      return pdf.output("dataurlstring");
    } catch (error) {
      console.error("Error generating PDF preview:", error);
      throw error;
    }
  };

  // Get estimated PDF file size in KB
  const estimateFileSize = (
    puzzles: SudokuPuzzle[],
    settings: PDFSettings,
  ): number => {
    const baseSize = 50; // KB base size
    const puzzleSize = 10; // KB per puzzle
    const solutionSize = 5; // KB per solution

    return baseSize + puzzles.length * (puzzleSize + solutionSize);
  };

  return {
    // State
    isExporting: readonly(isExporting),

    // Main functions
    generatePDF,
    downloadPDF,
    previewPDF,

    // Utility functions
    estimateFileSize,
    calculatePuzzleLayout,

    // Internal functions (exposed for advanced usage)
    drawSudokuGrid,
    addPageHeader,
  };
};
