// jsdom lacks the Fetch API classes that React Router's data router uses for navigations
// (`new Request(url, { signal })`). Expose Node's — together with Node's AbortController/
// AbortSignal, which Request requires. `fetch` itself is NOT exposed: tests must mock it.
const { TestEnvironment } = require('jest-environment-jsdom')

class JsdomWithFetchClasses extends TestEnvironment {
  constructor(...args) {
    super(...args)
    Object.assign(this.global, { Request, Response, Headers, AbortController, AbortSignal })
  }
}

module.exports = JsdomWithFetchClasses
