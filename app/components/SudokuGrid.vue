<template>
  <div
    class="grid grid-cols-9 bg-gray-800 border-2 border-gray-800"
    :class="containerClass"
    :style="containerStyle"
  >
    <div
      v-for="(cell, index) in grid"
      :key="`${gridId}-${index}`"
      class="bg-white flex items-center justify-center font-semibold text-gray-800 relative aspect-square"
      :class="[
        cell !== 0 ? 'bg-primary-50 text-primary-500' : '',
        // Right borders for 3x3 sections
        (index + 1) % 3 === 0 && (index + 1) % 9 !== 0 ? 'border-r-2 border-gray-800' : '',
        // Bottom borders for 3x3 sections
        Math.floor(index / 9) === 2 || Math.floor(index / 9) === 5 ? 'border-b-2 border-gray-800' : ''
      ]"
      :style="cellStyle"
    >
      {{ cell || "" }}
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  grid: number[]
  gridId: string
  containerClass?: string
  containerStyle?: string
  cellStyle?: string
}

const props = withDefaults(defineProps<Props>(), {
  containerClass: '',
  containerStyle: '',
  cellStyle: 'font-size: 9px; line-height: 1; width: 13px; height: 13px;'
})
</script>