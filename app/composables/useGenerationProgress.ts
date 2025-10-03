import { ref, computed, readonly } from 'vue';

export const useGenerationProgress = () => {
  const isGenerating = ref<boolean>(false);
  const current = ref<number>(0);
  const total = ref<number>(0);

  const percentage = computed<number>(() => {
    if (total.value === 0) return 0;
    return Math.round((current.value / total.value) * 100);
  });

  const startProgress = (totalCount: number): void => {
    isGenerating.value = true;
    current.value = 0;
    total.value = totalCount;
  };

  const updateProgress = (): void => {
    current.value++;
  };

  const completeProgress = (): void => {
    isGenerating.value = false;
    current.value = 0;
    total.value = 0;
  };

  const resetProgress = (): void => {
    isGenerating.value = false;
    current.value = 0;
    total.value = 0;
  };

  return {
    // State
    isGenerating: readonly(isGenerating),
    current: readonly(current),
    total: readonly(total),
    percentage,

    // Actions
    startProgress,
    updateProgress,
    completeProgress,
    resetProgress,
  };
};
