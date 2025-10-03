/**
 * Basic setup verification test
 * This test ensures the testing infrastructure is properly configured
 */

import { describe, it, expect, vi } from 'vitest'

describe('Testing Infrastructure Setup', () => {
  it('should have vitest globals available', () => {
    expect(describe).toBeDefined()
    expect(it).toBeDefined()
    expect(expect).toBeDefined()
  })

  it('should have jsPDF mock available', () => {
    // Create jsPDF mock for this test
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
    
    // Set up the mock
    globalThis.jsPDF = mockJsPDF
    
    expect(globalThis.jsPDF).toBeDefined()
    expect(typeof globalThis.jsPDF).toBe('function')
    
    // Test that the mock works
    const pdf = new globalThis.jsPDF()
    expect(pdf.addPage).toBeDefined()
    expect(pdf.save).toBeDefined()
  })

  it('should be able to create basic assertions', () => {
    expect(true).toBe(true)
    expect(1 + 1).toBe(2)
    expect('test').toMatch(/test/)
  })

  it('should support async tests', async () => {
    const promise = Promise.resolve('async test')
    await expect(promise).resolves.toBe('async test')
  })
})