import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { clearTestQueryClients } from '@/test/test-utils'

// Unmount first (RTL's own auto-cleanup runs later), then drop the caches the test filled.
afterEach(() => {
  cleanup()
  clearTestQueryClients()
})
