/**
 * Vitest setup file for Nuxt testing
 * This file is executed before each test file
 */

import { vi, beforeEach } from 'vitest'

// Mock jsPDF since it's loaded via CDN
const mockJsPDF = vi.fn().mockImplementation(() => ({
  addPage: vi.fn(),
  setFontSize: vi.fn(),
  text: vi.fn(),
  line: vi.fn(),
  rect: vi.fn(),
  save: vi.fn(),
  internal: {
    pageSize: {
      getWidth: vi.fn(() => 210),
      getHeight: vi.fn(() => 297)
    }
  }
}))

// Set up jsPDF mock in global scope immediately
Object.defineProperty(globalThis, 'jsPDF', {
  value: mockJsPDF,
  writable: true,
  configurable: true
})

// Setup global test environment
beforeEach(() => {
  // Reset all mocks before each test
  vi.clearAllMocks()

  // Ensure jsPDF mock is available in each test
  Object.defineProperty(globalThis, 'jsPDF', {
    value: mockJsPDF,
    writable: true,
    configurable: true
  })
})