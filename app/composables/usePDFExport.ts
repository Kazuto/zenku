import { ref, readonly } from "vue";

import type {
  DifficultyLevel,
  PuzzleType,
  AnyPuzzle,
  SudokuPuzzle,
  SamuraiSudokuPuzzle,
  PDFSettings,
  PuzzleLayout,
} from "#shared/types/sudoku";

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

  // Draw a single regular Sudoku grid in PDF with proper type safety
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

  // Draw a Samurai Sudoku (5 overlapping grids) in PDF
  const drawSamuraiSudoku = (
    pdf: any,
    grids: number[][],
    x: number,
    y: number,
    gridSize: number,
    fontSize: number = 8,
  ): void => {
    const cellSize = gridSize / 9;
    const overlap = cellSize * 3; // 3x3 overlap size

    // Calculate positions for 5 grids in Samurai layout
    const positions = [
      // Top-left grid (0)
      { x: x, y: y },
      // Top-right grid (1)
      { x: x + gridSize - overlap, y: y },
      // Center grid (2)
      { x: x + (gridSize - overlap) / 2, y: y + (gridSize - overlap) / 2 },
      // Bottom-left grid (3)
      { x: x, y: y + gridSize - overlap },
      // Bottom-right grid (4)
      { x: x + gridSize - overlap, y: y + gridSize - overlap },
    ];

    // Draw each grid
    for (let gridIndex = 0; gridIndex < 5; gridIndex++) {
      const grid = grids[gridIndex];
      const pos = positions[gridIndex];

      if (grid && pos) {
        drawSudokuGrid(
          pdf,
          grid,
          pos.x,
          pos.y,
          overlap + cellSize * 3,
          fontSize,
        );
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
  const calculatePuzzleLayout = (
    puzzlesPerPage: number,
    puzzleType: PuzzleType,
  ): PuzzleLayout => {
    if (puzzleType === "samurai") {
      // Samurai puzzles are always 1 per page due to complexity
      return { cols: 1, rows: 1, size: 200, spacing: 220 };
    }

    switch (puzzlesPerPage) {
      case 1:
        return { cols: 1, rows: 1, size: 160, spacing: 200 };
      case 2:
        return { cols: 1, rows: 2, size: 120, spacing: 140 };
      case 4:
        return { cols: 2, rows: 2, size: 80, spacing: 100 };
      default:
        return { cols: 1, rows: 1, size: 160, spacing: 200 };
    }
  };

  // Generate PDF with puzzles and solutions
  const generatePDF = async (
    puzzles: AnyPuzzle[],
    settings: PDFSettings,
  ): Promise<any> => {
    if (!window.jspdf) {
      throw new Error("jsPDF library not loaded");
    }

    isExporting.value = true;

    try {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF();
      const layout = calculatePuzzleLayout(
        settings.puzzlesPerPage,
        settings.puzzleType,
      );

      let currentPage = 1;
      let puzzleIndex = 0;

      // Add puzzles section with proper bounds checking
      while (puzzleIndex < puzzles.length) {
        if (currentPage > 1) pdf.addPage();

        const puzzleTypeLabel =
          settings.puzzleType === "samurai"
            ? "Samurai Sudoku"
            : "Sudoku Puzzles";
        addPageHeader(
          pdf,
          `${puzzleTypeLabel} - ${settings.difficulty.charAt(0).toUpperCase() + settings.difficulty.slice(1)} Level`,
          Math.ceil((puzzleIndex + 1) / settings.puzzlesPerPage),
        );

        const puzzlesOnThisPage = Math.min(
          settings.puzzlesPerPage,
          puzzles.length - puzzleIndex,
        );

        for (let p = 0; p < puzzlesOnThisPage; p++) {
          const currentPuzzle = puzzles[puzzleIndex + p];

          if (currentPuzzle) {
            // Calculate position based on layout
            const col = p % layout.cols;
            const row = Math.floor(p / layout.cols);
            const x = 20 + col * layout.spacing;
            const y = 40 + row * layout.spacing;

            if (currentPuzzle.type === "samurai") {
              const samuraiPuzzle = currentPuzzle as SamuraiSudokuPuzzle;
              drawSamuraiSudoku(
                pdf,
                samuraiPuzzle.puzzle,
                x,
                y,
                layout.size,
                6,
              );
            } else {
              const regularPuzzle = currentPuzzle as SudokuPuzzle;
              drawSudokuGrid(pdf, regularPuzzle.puzzle, x, y, layout.size);
            }

            pdf.setFontSize(12);
            pdf.text(`Puzzle ${puzzleIndex + p + 1}`, x, y - 5);
          }
        }

        puzzleIndex += puzzlesOnThisPage;
        currentPage++;
      }

      // Add solutions section
      addSolutionsPages(pdf, puzzles, settings.puzzleType);

      return pdf;
    } finally {
      isExporting.value = false;
    }
  };

  // Add solutions pages with compact layout and proper type safety
  const addSolutionsPages = (
    pdf: any,
    puzzles: AnyPuzzle[],
    puzzleType: PuzzleType,
  ): void => {
    pdf.addPage();
    addPageHeader(pdf, "Solutions");

    let solutionIndex = 0;
    let solutionPage = 1;

    while (solutionIndex < puzzles.length) {
      if (solutionPage > 1) {
        pdf.addPage();
        addPageHeader(pdf, "Solutions", solutionPage);
      }

      if (puzzleType === "samurai") {
        // Samurai solutions: 1 per page due to complexity
        const currentSolution = puzzles[solutionIndex] as SamuraiSudokuPuzzle;
        if (currentSolution && currentSolution.solution) {
          drawSamuraiSudoku(pdf, currentSolution.solution, 20, 40, 150, 4);

          pdf.setFontSize(10);
          pdf.text(`Solution ${solutionIndex + 1}`, 20, 35);
        }
        solutionIndex++;
      } else {
        // Regular solutions: 3 per row, 4 rows per page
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

            const currentSolution = puzzles[solutionIndex] as SudokuPuzzle;
            if (currentSolution && currentSolution.solution) {
              drawSudokuGrid(pdf, currentSolution.solution, x, y, 50, 6);

              pdf.setFontSize(8);
              pdf.text(`Sol ${solutionIndex + 1}`, x, y - 2);
            }

            solutionIndex++;
          }
        }
      }

      solutionPage++;
    }
  };

  // Download PDF with given filename
  const downloadPDF = async (
    puzzles: AnyPuzzle[],
    settings: PDFSettings,
    customFilename?: string | null,
  ): Promise<boolean> => {
    try {
      const pdf = await generatePDF(puzzles, settings);
      const puzzleTypePrefix =
        settings.puzzleType === "samurai" ? "samurai-" : "";
      const filename =
        customFilename ||
        `${puzzleTypePrefix}sudoku-${settings.difficulty}-${settings.puzzleCount}puzzles.pdf`;
      pdf.save(filename);
      return true;
    } catch (error) {
      console.error("Error generating PDF:", error);
      throw error;
    }
  };

  // Preview PDF (returns base64 data URL)
  const previewPDF = async (
    puzzles: AnyPuzzle[],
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
    puzzles: AnyPuzzle[],
    settings: PDFSettings,
  ): number => {
    const baseSize = 50; // KB base size
    const puzzleSize = settings.puzzleType === "samurai" ? 25 : 10; // KB per puzzle (Samurai is larger)
    const solutionSize = settings.puzzleType === "samurai" ? 15 : 5; // KB per solution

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
    drawSamuraiSudoku,
    addPageHeader,
  };
};
