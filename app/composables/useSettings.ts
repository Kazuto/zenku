import { ref, computed, watch } from 'vue';
import type { DifficultyLevel, PuzzleType, DifficultySettings } from "#shared/types/sudoku";

export const useSettings = () => {
  const difficulty = ref<DifficultyLevel>("medium");
  const puzzleCount = ref<number>(5);
  const puzzlesPerPage = ref<1 | 2 | 4>(1);
  const puzzleType = ref<PuzzleType>("regular");

  const difficultySettings: DifficultySettings = {
    expert: 17,
    hard: 20,
    medium: 23,
    easy: 26,
  };

  // Samurai Sudoku has different difficulty settings (5 grids × regular clues)
  const samuraiDifficultySettings: DifficultySettings = {
    expert: 85, // 17 × 5 grids
    hard: 100, // 20 × 5 grids
    medium: 115, // 23 × 5 grids
    easy: 130, // 26 × 5 grids
  };

  const currentClues = computed<number>(() =>
    puzzleType.value === "samurai"
      ? samuraiDifficultySettings[difficulty.value]
      : difficultySettings[difficulty.value],
  );

  const getDifficultyLabel = (level: DifficultyLevel): string => {
    if (puzzleType.value === "samurai") {
      const samuraiLabels: Record<DifficultyLevel, string> = {
        expert: "Expert (85 clues)",
        hard: "Hard (100 clues)",
        medium: "Medium (115 clues)",
        easy: "Easy (130 clues)",
      };
      return samuraiLabels[level];
    }

    const regularLabels: Record<DifficultyLevel, string> = {
      expert: "Expert (17 clues)",
      hard: "Hard (20 clues)",
      medium: "Medium (23 clues)",
      easy: "Easy (26 clues)",
    };
    return regularLabels[level];
  };

  const getPuzzleTypeLabel = (type: PuzzleType): string => {
    const labels: Record<PuzzleType, string> = {
      regular: "Regular Sudoku",
      samurai: "Samurai Sudoku",
    };
    return labels[type];
  };

  // Auto-adjust puzzles per page for Samurai puzzles
  watch(puzzleType, (newType) => {
    if (newType === "samurai") {
      puzzlesPerPage.value = 1; // Force 1 per page for Samurai
    }
  });

  return {
    // Reactive settings
    difficulty,
    puzzleCount,
    puzzlesPerPage,
    puzzleType,

    // Configuration
    difficultySettings,
    samuraiDifficultySettings,

    // Computed values
    currentClues,

    // Utility functions
    getDifficultyLabel,
    getPuzzleTypeLabel,
  };
};
