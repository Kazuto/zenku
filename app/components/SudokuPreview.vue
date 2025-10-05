<template>
  <div v-if="puzzles.length > 0">
    <!-- Regular Sudoku Preview -->
    <RegularSudokuPreview
      v-if="puzzles[0] && puzzles[0].type === 'regular'"
      :puzzle="(puzzles[0] as any)?.puzzle || []"
      :puzzle-stats="puzzleStats"
      :estimated-size="estimatedSize"
    />

    <!-- Samurai Sudoku Preview -->
    <SamuraiSudokuPreview
      v-else-if="puzzles[0] && puzzles[0].type === 'samurai'"
      :puzzle="(puzzles[0] as any)?.puzzle || []"
      :puzzle-stats="puzzleStats"
      :estimated-size="estimatedSize"
    />
  </div>
</template>

<script setup lang="ts">
import type { PuzzleStats } from "#shared/types/sudoku"

interface Props {
  puzzles: any[]
  puzzleStats: PuzzleStats | null
  estimatedSize: number
}

defineProps<Props>()
</script>