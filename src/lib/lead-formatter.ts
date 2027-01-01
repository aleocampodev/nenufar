export interface LeadTelegramPayload {
  id: string | number
  name: string
  whatsapp: string
  interest?: string | null
  notes?: string | null
  source?: string | null
}

const INTEREST_LABELS: Record<string, string> = {
  feria: 'Pieza vista en feria',
  collares: 'Collares',
  aretes: 'Aretes',
  conjuntos: 'Conjuntos',
  personalizado: 'Joya personalizada',
  otro: 'Otro / Catálogo general',
}

const SOURCE_LABELS: Record<string, string> = {
  home: 'Home (#contacto)',
  'feria-qr': 'Feria (QR)',
  shop: 'Catálogo (/shop)',
  manual: 'Registro manual',
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Builds a 1-tap wa.me link so Shirley can greet the lead immediately on WhatsApp.
 */
export function buildLeadReplyWhatsAppLink(lead: Pick<LeadTelegramPayload, 'name' | 'whatsapp'>): string {
  const digits = lead.whatsapp.replace(/\D/g, '')
  const greeting = `Hola ${lead.name.trim()}, soy Shirley de Nenúfar ✨ Qué lindo que nos escribiste, ¿en qué pieza te gustaría que te asesore?`
  return `https://wa.me/${digits}?text=${encodeURIComponent(greeting)}`
}

/**
 * Formats a new lead notification as clean Telegram HTML for Shirley's channel.
 */
export function formatLeadTelegramMessage(lead: LeadTelegramPayload): string {
  const lines: string[] = []
  const safeName = escapeHtml(lead.name.trim())
  const safePhone = escapeHtml(lead.whatsapp.trim())
  const interestLabel = lead.interest ? INTEREST_LABELS[lead.interest] || lead.interest : null
  const sourceLabel = lead.source ? SOURCE_LABELS[lead.source] || lead.source : 'Home (#contacto)'

  lines.push('✨ <b>NUEVO LEAD — NENÚFAR</b>')
  lines.push('━━━━━━━━━━━━━━━━━━━━━━━')
  lines.push(`<b>Nombre:</b> ${safeName}`)
  lines.push(`<b>WhatsApp:</b> ${safePhone}`)

  if (interestLabel) {
    lines.push(`<b>Interés:</b> ${escapeHtml(interestLabel)}`)
  }

  lines.push(`<b>Origen:</b> ${escapeHtml(sourceLabel)}`)

  if (lead.notes && lead.notes.trim()) {
    lines.push('')
    lines.push(`<b>Mensaje:</b> ${escapeHtml(lead.notes.trim())}`)
  }

  lines.push('')
  lines.push('━━━━━━━━━━━━━━━━━━━━━━━')
  const replyUrl = buildLeadReplyWhatsAppLink(lead)
  lines.push(`💬 <a href="${replyUrl}">Responder por WhatsApp a ${safeName}</a>`)

  const adminBaseUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? ''
  if (adminBaseUrl) {
    lines.push(`📋 <a href="${adminBaseUrl}/admin/collections/leads/${lead.id}">Ver lead en Payload Admin</a>`)
  }

  return lines.join('\n')
}
