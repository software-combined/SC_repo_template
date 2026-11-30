const MAX_NAME_LENGTH = 50

/** Builds the greeting the home page shows. See docs/example/greeting/README.md. */
export function greet(name: string): string {
  const cleaned = name.trim().slice(0, MAX_NAME_LENGTH)
  return `Hello, ${cleaned === '' ? 'there' : cleaned}!`
}
