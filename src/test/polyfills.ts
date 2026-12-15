// jsdom lacks some Web APIs that React Router / fetch-based code expects.
import { TextDecoder, TextEncoder } from 'node:util'

Object.assign(globalThis, { TextEncoder, TextDecoder })

if (!globalThis.fetch) {
  // Tests stub this with jest.spyOn(globalThis, 'fetch'); calling it unstubbed is a bug.
  globalThis.fetch = () => Promise.reject(new Error('fetch is not mocked in this test'))
}

// Radix Select uses pointer capture and scrollIntoView, which jsdom doesn't implement.
if (typeof Element !== 'undefined') {
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.releasePointerCapture ??= () => {}
  Element.prototype.scrollIntoView ??= () => {}
}

// jsdom has <dialog> but not its modal API.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
}
