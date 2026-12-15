/** Formats an 8-digit contact number as `6736 3939`; anything else is returned as is. */
export function formatContactNumber(value: string) {
  return /^\d{8}$/.test(value) ? `${value.slice(0, 4)} ${value.slice(4)}` : value
}
