<template>
  <div
    class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-600 to-purple-700 p-5"
  >
    <div class="max-w-4xl mx-auto bg-white rounded-3xl p-8 shadow-2xl">
      <h1
        class="text-center text-gray-800 mb-8 text-4xl sm:text-5xl font-light"
      >
        🧩 Sudoku Puzzle Generator
      </h1>

      <div
        class="bg-gradient-to-r from-yellow-200 to-yellow-300 p-4 rounded-2xl mb-6"
      >
        <h3 class="text-gray-800 mb-3 text-lg font-semibold">
          Puzzle Types & Difficulty Levels
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 class="font-semibold text-gray-800 mb-2">Regular Sudoku</h4>
            <div class="text-sm text-gray-800 space-y-1">
              <div><span class="font-semibold">Expert:</span> 17 clues</div>
              <div><span class="font-semibold">Hard:</span> 20 clues</div>
              <div><span class="font-semibold">Medium:</span> 23 clues</div>
              <div><span class="font-semibold">Easy:</span> 26 clues</div>
            </div>
          </div>
          <div>
            <h4 class="font-semibold text-gray-800 mb-2">Samurai Sudoku</h4>
            <div class="text-sm text-gray-800 space-y-1">
              <div>
                <span class="font-semibold">Expert:</span> 85 clues (5 grids)
              </div>
              <div>
                <span class="font-semibold">Hard:</span> 100 clues (5 grids)
              </div>
              <div>
                <span class="font-semibold">Medium:</span> 115 clues (5 grids)
              </div>
              <div>
                <span class="font-semibold">Easy:</span> 130 clues (5 grids)
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 p-6 bg-gray-50 rounded-2xl"
      >
        <div class="flex flex-col">
          <label
            for="puzzleType"
            class="font-semibold text-gray-600 mb-2 text-sm"
          >
            Puzzle Type
          </label>
          <select
            id="puzzleType"
            v-model="puzzleType"
            class="p-3 border-2 border-gray-200 rounded-lg text-base transition-all duration-300 bg-white focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          >
            <option value="regular">Regular Sudoku</option>
            <option value="samurai">Samurai Sudoku</option>
          </select>
        </div>

        <div class="flex flex-col">
          <label
            for="difficulty"
            class="font-semibold text-gray-600 mb-2 text-sm"
          >
            Difficulty Level
          </label>
          <select
            id="difficulty"
            v-model="difficulty"
            class="p-3 border-2 border-gray-200 rounded-lg text-base transition-all duration-300 bg-white focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          >
            <option value="expert">{{ getDifficultyLabel("expert") }}</option>
            <option value="hard">{{ getDifficultyLabel("hard") }}</option>
            <option value="medium">{{ getDifficultyLabel("medium") }}</option>
            <option value="easy">{{ getDifficultyLabel("easy") }}</option>
          </select>
        </div>

        <div class="flex flex-col">
          <label
            for="puzzleCount"
            class="font-semibold text-gray-600 mb-2 text-sm"
          >
            Number of Puzzles
          </label>
          <input
            type="number"
            id="puzzleCount"
            v-model.number="puzzleCount"
            min="1"
            :max="puzzleType === 'samurai' ? 10 : 50"
            class="p-3 border-2 border-gray-200 rounded-lg text-base transition-all duration-300 bg-white focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          />
        </div>

        <div v-if="puzzleType === 'regular'" class="flex flex-col">
          <label
            for="puzzlesPerPage"
            class="font-semibold text-gray-600 mb-2 text-sm"
          >
            Puzzles per Page
          </label>
          <select
            id="puzzlesPerPage"
            v-model.number="puzzlesPerPage"
            class="p-3 border-2 border-gray-200 rounded-lg text-base transition-all duration-300 bg-white focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          >
            <option :value="1">1 puzzle per page</option>
            <option :value="2">2 puzzles per page</option>
            <option :value="4">4 puzzles per page</option>
          </select>
        </div>

        <div v-else class="flex flex-col justify-center">
          <div class="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
            <span class="font-semibold">ℹ️ Note:</span> Samurai puzzles are
            limited to 1 per page due to their complexity.
          </div>
        </div>
      </div>

      <button
        @click="handleGeneratePuzzles"
        :disabled="isGenerating || isExporting"
        class="bg-gradient-to-r from-primary-500 to-secondary-500 text-white border-none py-4 px-8 rounded-full text-lg font-semibold cursor-pointer transition-all duration-300 mx-auto block min-w-[200px] hover:transform hover:-translate-y-1 hover:shadow-lg hover:shadow-primary-500/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
      >
        {{ isGenerating ? "Generating Puzzles..." : "Generate Puzzles" }}
      </button>

      <div v-if="isGenerating" class="my-6 text-center text-gray-600">
        <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
          <div
            class="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-300"
            :style="{ width: percentage + '%' }"
          ></div>
        </div>
        <div>Progress: {{ percentage }}% ({{ current }}/{{ total }})</div>
      </div>

      <!-- Regular Sudoku Preview -->
      <div
        v-if="puzzles.length > 0 && puzzles[0] && puzzles[0].type === 'regular'"
        class="my-8 text-center"
      >
        <h3 class="mb-6 text-xl font-semibold text-gray-800">
          Preview (First Puzzle)
        </h3>
        <div
          class="grid grid-cols-9 gap-px bg-gray-800 border-4 border-gray-800 rounded-xl max-w-md mx-auto aspect-square mb-6"
        >
          <div
            v-for="(cell, index) in (puzzles[0] as any)?.puzzle || []"
            :key="index"
            class="bg-white flex items-center justify-center text-lg font-semibold text-gray-800 relative"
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

      <!-- Samurai Sudoku Preview -->
      <div
        v-if="puzzles.length > 0 && puzzles[0] && puzzles[0].type === 'samurai'"
        class="my-8 text-center"
      >
        <h3 class="mb-6 text-xl font-semibold text-gray-800">
          Preview (First Samurai Puzzle)
        </h3>
        <div class="relative max-w-2xl mx-auto p-4 bg-gray-100 rounded-xl">
          <!-- Top Row: Top-left and Top-right grids -->
          <div class="flex justify-between mb-4">
            <!-- Top-left grid -->
            <div
              class="grid grid-cols-9 gap-px bg-gray-800 border-2 border-gray-800 rounded w-32 h-32"
            >
              <div
                v-for="(cell, index) in (puzzles[0] as any)?.puzzle?.[0] || []"
                :key="'tl-' + index"
                class="bg-white flex items-center justify-center text-xs font-semibold text-gray-800"
                :class="cell !== 0 ? 'bg-primary-50 text-primary-500' : ''"
              >
                {{ cell || "" }}
              </div>
            </div>

            <!-- Top-right grid -->
            <div
              class="grid grid-cols-9 gap-px bg-gray-800 border-2 border-gray-800 rounded w-32 h-32"
            >
              <div
                v-for="(cell, index) in (puzzles[0] as any)?.puzzle?.[1] || []"
                :key="'tr-' + index"
                class="bg-white flex items-center justify-center text-xs font-semibold text-gray-800"
                :class="cell !== 0 ? 'bg-primary-50 text-primary-500' : ''"
              >
                {{ cell || "" }}
              </div>
            </div>
          </div>

          <!-- Center grid -->
          <div class="flex justify-center mb-4">
            <div
              class="grid grid-cols-9 gap-px bg-gray-800 border-2 border-gray-800 rounded w-32 h-32"
            >
              <div
                v-for="(cell, index) in (puzzles[0] as any)?.puzzle?.[2] || []"
                :key="'center-' + index"
                class="bg-white flex items-center justify-center text-xs font-semibold text-gray-800"
                :class="cell !== 0 ? 'bg-primary-50 text-primary-500' : ''"
              >
                {{ cell || "" }}
              </div>
            </div>
          </div>

          <!-- Bottom Row: Bottom-left and Bottom-right grids -->
          <div class="flex justify-between">
            <!-- Bottom-left grid -->
            <div
              class="grid grid-cols-9 gap-px bg-gray-800 border-2 border-gray-800 rounded w-32 h-32"
            >
              <div
                v-for="(cell, index) in (puzzles[0] as any)?.puzzle?.[3] || []"
                :key="'bl-' + index"
                class="bg-white flex items-center justify-center text-xs font-semibold text-gray-800"
                :class="cell !== 0 ? 'bg-primary-50 text-primary-500' : ''"
              >
                {{ cell || "" }}
              </div>
            </div>

            <!-- Bottom-right grid -->
            <div
              class="grid grid-cols-9 gap-px bg-gray-800 border-2 border-gray-800 rounded w-32 h-32"
            >
              <div
                v-for="(cell, index) in (puzzles[0] as any)?.puzzle?.[4] || []"
                :key="'br-' + index"
                class="bg-white flex items-center justify-center text-xs font-semibold text-gray-800"
                :class="cell !== 0 ? 'bg-primary-50 text-primary-500' : ''"
              >
                {{ cell || "" }}
              </div>
            </div>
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

      <div
        v-if="puzzles.length > 0"
        class="text-center mt-8 p-6 bg-gray-50 rounded-2xl"
      >
        <h3 class="mb-6 text-xl font-semibold text-gray-800">
          Download Options
        </h3>
        <button
          @click="handleDownloadPDF"
          :disabled="isExporting"
          class="bg-gradient-to-r from-green-500 to-teal-500 text-white border-none py-4 px-8 rounded-full text-lg font-semibold cursor-pointer transition-all duration-300 m-3 hover:transform hover:-translate-y-1 hover:shadow-lg hover:shadow-green-500/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
        >
          {{ isExporting ? "📄 Generating PDF..." : "📄 Download PDF" }}
        </button>
        <div class="text-sm text-gray-600 mt-3 leading-relaxed">
          <span v-if="puzzleType === 'regular'">
            PDF will contain {{ puzzleCount }} puzzle(s) with
            {{ puzzlesPerPage }} puzzle(s) per page,<br />
            followed by all solutions (3 solutions per row for compact
            printing).
          </span>
          <span v-else>
            PDF will contain {{ puzzleCount }} Samurai puzzle(s) with 1 puzzle
            per page,<br />
            followed by all solutions (1 solution per page due to complexity).
          </span>
        </div>
      </div>

      <!-- Error handling -->
      <div
        v-if="error"
        class="bg-gradient-to-r from-red-500 to-orange-500 text-white p-4 rounded-xl my-6 text-center"
      >
        <h4 class="mb-3 text-lg font-semibold">❌ Error</h4>
        <p class="mb-3">{{ error }}</p>
        <button
          @click="clearError"
          class="bg-white/20 text-white border border-white/30 py-2 px-4 rounded-lg cursor-pointer mt-3 transition-colors duration-300 hover:bg-white/30"
        >
          Clear
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Explicit imports for Nuxt 4 compatibility (fallback if auto-import fails)
import { useSettings } from "~/composables/useSettings";
import { useGenerationProgress } from "~/composables/useGenerationProgress";
import { useSudokuGenerator } from "~/composables/useSudokuGenerator";
import { usePDFExport } from "~/composables/usePDFExport";
import type { PDFSettings, PuzzleStats } from "#shared/types/sudoku";

// Use Nuxt composables with proper typing
const {
  difficulty,
  puzzleCount,
  puzzlesPerPage,
  puzzleType,
  currentClues,
  getDifficultyLabel,
} = useSettings();

const {
  isGenerating,
  current,
  total,
  percentage,
  startProgress,
  updateProgress,
  completeProgress,
} = useGenerationProgress();

const { puzzles, generatePuzzles, clearPuzzles, getPuzzleStats } =
  useSudokuGenerator();

const { isExporting, downloadPDF, estimateFileSize } = usePDFExport();

// Local state for error handling
const error = ref<string | null>(null);

// Computed values with proper typing
const puzzleStats = computed<PuzzleStats | null>(() => getPuzzleStats());

const estimatedSize = computed<number>(() => {
  if (puzzles.value.length === 0) return 0;

  const settings: PDFSettings = {
    difficulty: difficulty.value,
    puzzleCount: puzzleCount.value,
    puzzlesPerPage: puzzlesPerPage.value,
    puzzleType: puzzleType.value,
  };

  return estimateFileSize(puzzles.value, settings);
});

// Methods with proper error handling and typing
const handleGeneratePuzzles = async (): Promise<void> => {
  try {
    error.value = null;
    clearPuzzles();
    startProgress(puzzleCount.value);

    await generatePuzzles(
      puzzleCount.value,
      currentClues.value,
      updateProgress,
      puzzleType.value,
    );
  } catch (err) {
    console.error("Error generating puzzles:", err);
    error.value = "Failed to generate puzzles. Please try again.";
  } finally {
    completeProgress();
  }
};

const handleDownloadPDF = async (): Promise<void> => {
  try {
    error.value = null;

    const settings: PDFSettings = {
      difficulty: difficulty.value,
      puzzleCount: puzzleCount.value,
      puzzlesPerPage: puzzlesPerPage.value,
      puzzleType: puzzleType.value,
    };

    await downloadPDF(puzzles.value, settings);
  } catch (err) {
    console.error("Error downloading PDF:", err);
    error.value =
      "Failed to generate PDF. Please ensure your browser supports PDF generation.";
  }
};

const clearError = (): void => {
  error.value = null;
};

// Set page title and meta with proper typing
useHead({
  title: "Sudoku Puzzle Generator - Regular & Samurai Sudoku",
  meta: [
    {
      name: "description",
      content:
        "Generate custom Regular and Samurai Sudoku puzzles with different difficulty levels and download as PDF for printing.",
    },
  ],
});
</script>
