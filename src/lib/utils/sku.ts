/**
 * Generates a random SKU in the format SKU-XXXXXXXX
 * Pure utility — safe to import in both client and server components.
 */
export function generateSku(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  const rand = Array.from({ length: 8 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("")
  return `SKU-${rand}`
}
