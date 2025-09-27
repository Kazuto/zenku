export type DifficultyLevel = "expert" | "hard" | "medium" | "easy";

export interface DifficultySettings {
  expert: number;
  hard: number;
  medium: number;
  easy: number;
}

export const useSettings = () => {
  const difficulty = ref<DifficultyLevel>("medium");
  const puzzleCount = ref<number>(5);
  const puzzlesPerPage = ref<1 | 2 | 4>(1);

  const difficultySettings: DifficultySettings = {
    expert: 17,
    hard: 20,
    medium: 23,
    easy: 26,
  };

  const currentClues = computed<number>(
    () => difficultySettings[difficulty.value],
  );

  const getDifficultyLabel = (level: DifficultyLevel): string => {
    const labels: Record<DifficultyLevel, string> = {
      expert: "Expert (17 clues)",
      hard: "Hard (20 clues)",
      medium: "Medium (23 clues)",
      easy: "Easy (26 clues)",
    };
    return labels[level];
  };

  return {
    // Reactive settings
    difficulty,
    puzzleCount,
    puzzlesPerPage,

    // Configuration
    difficultySettings,

    // Computed values
    currentClues,

    // Utility functions
    getDifficultyLabel,
  };
};
