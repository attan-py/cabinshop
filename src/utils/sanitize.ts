/**
 * Input sanitisation utilities (PRD §14 Security Requirements).
 * All checkout form inputs are sanitised before submission and no
 * raw user strings are ever rendered via v-html.
 */

/**
 * Strips HTML tags and trims whitespace from a string.
 * Use for any free-text user input before storing or submitting.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>/g, '') // remove HTML tags
    .replace(/[\u0000-\u001F\u007F]/g, '') // remove control chars
    .trim()
}

/**
 * Sanitises a postcode against a locale-appropriate pattern.
 * Defaults to a generic alphanumeric pattern (letters, digits, spaces, hyphens).
 */
export function sanitizePostcode(input: string, pattern?: RegExp): string {
  const cleaned = sanitizeText(input)
  const re = pattern ?? /^[A-Za-z0-9\s-]{3,10}$/
  return re.test(cleaned) ? cleaned : ''
}

/**
 * Sanitises a phone number to digits, spaces, +, -, and parentheses.
 */
export function sanitizePhone(input: string): string {
  const cleaned = sanitizeText(input)
  return cleaned.replace(/[^\d+\-\s()]/g, '')
}

/**
 * Sanitises an email address to a safe subset of characters.
 */
export function sanitizeEmail(input: string): string {
  return sanitizeText(input).replace(/[^A-Za-z0-9._%+\-@]/g, '')
}

/**
 * Sanitises an entire form object (record of strings) in place.
 * Returns a new object with all values sanitised.
 */
export function sanitizeForm<T extends Record<string, string>>(form: T): T {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(form)) {
    result[key] = sanitizeText(value)
  }
  return result as T
}
