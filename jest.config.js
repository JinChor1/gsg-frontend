/** @type {import('jest').Config} */
export default {
  // jsdom + Node's Request/AbortSignal, needed by the React Router data router.
  testEnvironment: '<rootDir>/src/test/jsdom-environment.cjs',
  roots: ['<rootDir>/src'],
  // Recycle a worker once it grows past this, so long suites can't run it out of heap.
  workerIdleMemoryLimit: '512MB',
  setupFiles: ['<rootDir>/src/test/polyfills.ts'],
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  transform: {
    '^.+\\.(t|j)sx?$': [
      '@swc/jest',
      {
        jsc: {
          parser: { syntax: 'typescript', tsx: true },
          transform: { react: { runtime: 'automatic' } },
          target: 'es2022',
        },
        module: { type: 'commonjs' },
      },
    ],
  },
  // lodash-es ships ESM only; let SWC transpile it for Jest.
  transformIgnorePatterns: ['/node_modules/(?!lodash-es/)'],
  moduleNameMapper: {
    // import.meta.env doesn't exist under Jest: swap the env module for a stub.
    '^@/lib/env$': '<rootDir>/src/test/env.mock.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss)$': 'identity-obj-proxy',
    '\\.(svg|png|jpe?g|gif|webp|avif)$': '<rootDir>/src/test/file.mock.ts',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/main.tsx',
    // App wiring (router/providers) is covered by E2E, not unit tests.
    '!src/app/router.tsx',
    '!src/app/providers.tsx',
    '!src/components/ui/**',
    '!src/test/**',
  ],
  coverageThreshold: {
    global: { branches: 70, functions: 70, lines: 70, statements: 70 },
  },
}
