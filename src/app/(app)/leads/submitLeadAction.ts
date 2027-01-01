'use server'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { validateConsent } from '@/lib/consent'
import { normalizeWhatsAppContact, validateWhatsAppContact } from '@/lib/contact-validation'
import { formatLeadTelegramMessage } from '@/lib/lead-formatter'
import { sendTelegramMessage } from '@/lib/telegram'

export interface SubmitLeadState {
  status: 'idle' | 'error' | 'success'
  errorMessage?: string
  leadName?: string
  duplicate?: boolean
}

const VALID_INTERESTS = new Set([
  'feria',
  'collares',
  'aretes',
  'conjuntos',
  'personalizado',
  'otro',
])

const VALID_SOURCES = new Set(['home', 'feria-qr', 'shop', 'manual'])

const DEDUP_WINDOW_MS = 5 * 60 * 1000

export async function submitLeadAction(
  _prevState: SubmitLeadState,
  formData: FormData,
): Promise<SubmitLeadState> {
  const name = String(formData.get('name') ?? '').trim()
  const rawWhatsapp = String(formData.get('whatsapp') ?? '').trim()
  const rawInterest = String(formData.get('interest') ?? 'feria').trim()
  const notes = String(formData.get('notes') ?? '').trim().slice(0, 500)
  const rawSource = String(formData.get('source') ?? 'home').trim()
  const consent = formData.get('consent')

  if (!name || name.length < 2) {
    return {
      status: 'error',
      errorMessage: 'Por favor ingresa tu nombre para saber cómo dirigirnos a ti.',
    }
  }

  const phoneValidation = validateWhatsAppContact(rawWhatsapp)
  if (!phoneValidation.ok) {
    return {
      status: 'error',
      errorMessage:
        phoneValidation.reason || 'Por favor ingresa un número de WhatsApp válido (10 dígitos).',
    }
  }

  const consentValidation = validateConsent(consent)
  if (!consentValidation.ok) {
    return {
      status: 'error',
      errorMessage: consentValidation.reason,
    }
  }

  const whatsapp = normalizeWhatsAppContact(rawWhatsapp)
  const interest = (VALID_INTERESTS.has(rawInterest) ? rawInterest : 'feria') as
    | 'feria'
    | 'collares'
    | 'aretes'
    | 'conjuntos'
    | 'personalizado'
    | 'otro'
  const source = (VALID_SOURCES.has(rawSource) ? rawSource : 'home') as
    | 'home'
    | 'feria-qr'
    | 'shop'
    | 'manual'

  try {
    const payload = await getPayload({ config: configPromise })

    // 5-minute deduplication window per normalized WhatsApp number
    const windowStart = new Date(Date.now() - DEDUP_WINDOW_MS).toISOString()
    const existing = await payload.find({
      collection: 'leads',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: {
        and: [
          { whatsapp: { equals: whatsapp } },
          { createdAt: { greater_than_equal: windowStart } },
        ],
      },
    })

    if (existing.docs.length > 0) {
      return {
        status: 'success',
        leadName: name,
        duplicate: true,
      }
    }

    const created = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        name,
        whatsapp,
        interest,
        notes: notes || undefined,
        source,
        status: 'new',
        consentAccepted: true,
        consentTimestamp: new Date().toISOString(),
      },
    })

    // Non-blocking Telegram notification — lead is already safely persisted in Payload CMS
    const telegramText = formatLeadTelegramMessage({
      id: created.id,
      name,
      whatsapp,
      interest,
      notes: notes || undefined,
      source,
    })

    const tgResult = await sendTelegramMessage({
      text: telegramText,
      parseMode: 'HTML',
      disableWebPagePreview: true,
    })

    if (!tgResult.ok) {
      payload.logger.warn({
        msg: '[submitLeadAction] Lead saved in Payload but Telegram notification failed',
        leadId: created.id,
        error: tgResult.error,
      })
    }

    return {
      status: 'success',
      leadName: name,
    }
  } catch (err) {
    console.error('[submitLeadAction] Failed to save lead:', err)
    return {
      status: 'error',
      errorMessage: 'No pudimos guardar tus datos en este momento. Intenta de nuevo o escríbenos por WhatsApp.',
    }
  }
}
