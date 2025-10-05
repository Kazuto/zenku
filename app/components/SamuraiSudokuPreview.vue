<template>
  <div class="my-8 text-center">
    <h3 class="mb-6 text-xl font-semibold text-gray-800">
      Preview (First Samurai Puzzle)
    </h3>
    <div class="relative max-w-2xl mx-auto p-4 bg-gray-100 rounded-xl">
      <!-- Samurai Cross Layout -->
      <div class="relative w-[450px] h-[450px] mx-auto">
        <!-- Top-left grid -->
        <SudokuGrid
          :grid="puzzle[0] || []"
          grid-id="tl"
          container-class="absolute z-10"
          container-style="top: 23px; left: 23px; width: 175px; height: 175px;"
          cell-style="font-size: 10px; line-height: 1; width: 18px; height: 18px;"
        />

        <!-- Top-right grid -->
        <SudokuGrid
          :grid="puzzle[1] || []"
          grid-id="tr"
          container-class="absolute z-10"
          container-style="top: 23px; left: 251px; width: 175px; height: 175px;"
          cell-style="font-size: 10px; line-height: 1; width: 18px; height: 18px;"
        />

        <!-- Center grid -->
        <SudokuGrid
          :grid="puzzle[2] || []"
          grid-id="center"
          container-class="absolute z-20 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          container-style="width: 176px; height: 176px;"
          cell-style="font-size: 10px; line-height: 1; width: 18px; height: 18px;"
        />

        <!-- Bottom-left grid -->
        <SudokuGrid
          :grid="puzzle[3] || []"
          grid-id="bl"
          container-class="absolute z-10"
          container-style="top: 251px; left: 23px; width: 175px; height: 175px;"
          cell-style="font-size: 10px; line-height: 1; width: 18px; height: 18px;"
        />

        <!-- Bottom-right grid -->
        <SudokuGrid
          :grid="puzzle[4] || []"
          grid-id="br"
          container-class="absolute z-10"
          container-style="top: 251px; left: 251px; width: 175px; height: 175px;"
          cell-style="font-size: 10px; line-height: 1; width: 18px; height: 18px;"
        />
      </div>
      
      <!-- Cross pattern indicator -->
      <div class="text-center mt-4 text-sm text-gray-600">
        ✚ Samurai Cross Pattern: 5 interconnected 9×9 grids
      </div>
    </div>

    <!-- Samurai Statistics -->
    <div
      v-if="puzzleStats"
      class="p-4 bg-gray-50 rounded-xl text-left mt-4"
    >
      <h4 class="mb-3 text-gray-800 font-semibold">
        Generated Samurai Puzzle Statistics
      </h4>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="flex justify-between items-center">
          <span class="font-medium text-gray-600">Total Puzzles:</span>
          <span class="font-semibold text-gray-800">{{
            puzzleStats.totalPuzzles
          }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="font-medium text-gray-600">Average Clues:</span>
          <span class="font-semibold text-gray-800">{{
            Math.round(puzzleStats.averageClues)
          }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="font-medium text-gray-600">Estimated PDF Size:</span>
          <span class="font-semibold text-gray-800"
            >{{ estimatedSize }} KB</span
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PuzzleStats } from "#shared/types/sudoku"

interface Props {
  puzzle: number[][]
  puzzleStats: PuzzleStats | null
  estimatedSize: number
}

defineProps<Props>()
</script>