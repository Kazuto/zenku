<template>
  <div class="my-8 text-center">
    <h3 class="mb-6 text-xl font-semibold text-gray-800">
      Preview (First Puzzle)
    </h3>
    <div
      class="grid grid-cols-9 gap-px bg-gray-800 border-4 border-gray-800 max-w-md mx-auto aspect-square mb-6"
    >
      <div
        v-for="(cell, index) in puzzle"
        :key="index"
        class="bg-white flex items-center justify-center text-lg font-semibold text-gray-800 relative aspect-square"
        :class="[
          cell !== 0 ? 'bg-primary-50 text-primary-500' : '',
          // Right borders for 3x3 sections
          (index + 1) % 3 === 0 && (index + 1) % 9 !== 0
            ? 'border-r-2 border-gray-800'
            : '',
          // Bottom borders for 3x3 sections
          Math.floor(index / 9) === 2 || Math.floor(index / 9) === 5
            ? 'border-b-2 border-gray-800'
            : '',
        ]"
      >
        {{ cell || "" }}
      </div>
    </div>

    <!-- Regular Puzzle Statistics -->
    <div v-if="puzzleStats" class="p-4 bg-gray-50 rounded-xl text-left">
      <h4 class="mb-3 text-gray-800 font-semibold">
        Generated Puzzle Statistics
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
  puzzle: number[]
  puzzleStats: PuzzleStats | null
  estimatedSize: number
}

defineProps<Props>()
</script>