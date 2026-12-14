// jsdom lacks some Web APIs that React Router / fetch-based code expects.
import { TextDecoder, TextEncoder } from 'node:util'

Object.assign(globalThis, { TextEncoder, TextDecoder })

if (!globalThis.fetch) {
  // Tests stub this with jest.spyOn(globalThis, 'fetch'); calling it unstubbed is a bug.
  globalThis.fetch = () => Promise.reject(new Error('fetch is not mocked in this test'))
}
