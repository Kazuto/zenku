// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  // App configuration
  app: {
    head: {
      title: "Zenku - Sudoku Puzzle Generator",
      htmlAttrs: {
        lang: "en",
      },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "Generate custom Sudoku puzzles with different difficulty levels and download as PDF for printing.",
        },
        {
          name: "keywords",
          content: "sudoku, puzzle, generator, pdf, print, game, brain teaser",
        },
        { name: "author", content: "Kai Mayer" },
        { property: "og:title", content: "Zenku - Sudoku Puzzle Generator" },
        {
          property: "og:description",
          content:
            "Generate custom Sudoku puzzles with different difficulty levels",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
      link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
      script: [
        {
          src: "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
          defer: true,
        },
      ],
    },
  },

  // Ensure TypeScript support
  typescript: {
    strict: true,
    typeCheck: true,
  },

  // Tailwind CSS configuration
  tailwindcss: {
    config: {
      theme: {
        extend: {
          colors: {
            primary: {
              50: "#f0f4ff",
              100: "#e0e7ff",
              500: "#667eea",
              600: "#5a67d8",
              700: "#4c51bf",
            },
            secondary: {
              500: "#764ba2",
              600: "#6b46c1",
            },
          },
          fontFamily: {
            sans: ["Segoe UI", "Tahoma", "Geneva", "Verdana", "sans-serif"],
          },
        },
      },
    },
  },

  // Runtime configuration
  runtimeConfig: {
    // Private keys (only available on server-side)
    // None needed for this app

    // Public keys (exposed to client-side)
    public: {
      appName: "Zenku - Sudoku Puzzle Generator",
      version: "1.0.0",
    },
  },

  // Path aliases
  alias: {
    "@": ".",
    "@tests": "./tests",
  },

  modules: [
    "@nuxt/eslint",
    "@nuxt/icon",
    "@nuxt/test-utils/module",
    "@nuxt/image",
    "@nuxtjs/tailwindcss",
  ],
});
