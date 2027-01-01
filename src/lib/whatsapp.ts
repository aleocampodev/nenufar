export const DEFAULT_SHIRLEY_WHATSAPP = '573011208757'

/**
 * Returns Shirley's WhatsApp phone number in international digits-only format (Colombia +57).
 * Reads NEXT_PUBLIC_SHIRLEY_WHATSAPP when configured, falling back to DEFAULT_SHIRLEY_WHATSAPP.
 */
export function getShirleyWhatsAppPhone(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SHIRLEY_WHATSAPP?.replace(/\D/g, '')
  return fromEnv || DEFAULT_SHIRLEY_WHATSAPP
}

/**
 * Builds a valid wa.me deep link to Shirley's WhatsApp with an optional pre-filled message.
 */
export function buildWhatsAppUrl(message?: string): string {
  const phone = getShirleyWhatsAppPhone()
  if (!message) {
    return `https://wa.me/${phone}`
  }
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

/**
 * Ensures any wa.me URL missing a recipient phone number (e.g. legacy CMS records)
 * is rewritten to target Shirley's configured WhatsApp number.
 */
export function normalizeWhatsAppUrl(url: string): string {
  const trimmed = url.trim()
  if (!trimmed) return trimmed

  const phone = getShirleyWhatsAppPhone()
  const fixedSpelling = trimmed.replaceAll('N%C3%A9nufar', 'Nen%C3%BAfar')

  if (/^https?:\/\/wa\.me\/?(?:\?|$)/i.test(fixedSpelling)) {
    return fixedSpelling.replace(/^https?:\/\/wa\.me\/?/i, `https://wa.me/${phone}`)
  }

  return fixedSpelling
}
