# Zenku - Sudoku Generator

A modern Sudoku puzzle generator built with Nuxt 3, supporting both regular and Samurai Sudoku puzzles with PDF export functionality.

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
bun run dev
```

## Testing

Run the test suite:

```bash
# Run all tests once
bun run test

# Run tests in watch mode during development
bun run test:watch

# Run tests with coverage report
bun run test:coverage

# Run tests with interactive UI
bun run test:ui
```

The test suite includes:
- Unit tests for core Sudoku algorithms
- Integration tests for complete workflows
- Performance benchmarks
- PDF export validation

Coverage thresholds are set to 80% for branches, functions, lines, and statements.

## Linting and Type Checking

```bash
# Run ESLint
bun run lint

# Fix ESLint issues automatically
bun run lint:fix

# Run TypeScript type checking
bun run type-check
```

## Production

Build the application for production:

```bash
bun run build
```

Locally preview production build:

```bash
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
