// zod/mini (same package) is tree-shakable: measured ~17 KB gz smaller than classic zod on the form routes.
import * as z from 'zod/mini'

// Mirrors gsg-backend `displayText()`: no control/invisible chars, at least one visible char.
const NO_CONTROL_OR_INVISIBLE = /^[^\p{Cc}\p{Cf}]*$/u
const HAS_VISIBLE_CHARACTER = /[^\s\u115F\u1160\u3164\uFFA0\u2800]/u

/**
 * Display text such as a teacher or class name, mirroring the backend `displayText()` rules:
 * trimmed, NFC-normalised, 1–100 characters, no control or invisible characters, at least one
 * visible character. `label` starts each message, e.g. "Class name is required.".
 */
export const displayTextField = (label: string) =>
  z.string().check(
    z.trim(),
    z.normalize('NFC'),
    z.minLength(1, { error: `${label} is required.`, abort: true }),
    z.maxLength(100, { error: `${label} must be at most 100 characters.`, abort: true }),
    z.regex(NO_CONTROL_OR_INVISIBLE, {
      error: `${label} must not contain control or invisible characters.`,
      abort: true,
    }),
    z.regex(HAS_VISIBLE_CHARACTER, `${label} is required.`),
  )
