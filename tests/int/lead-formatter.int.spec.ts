import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { buildLeadReplyWhatsAppLink, formatLeadTelegramMessage } from '@/lib/lead-formatter'

describe('lead-formatter', () => {
  const prevServerUrl = process.env.NEXT_PUBLIC_SERVER_URL

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://nenufar-two.vercel.app'
  })

  afterEach(() => {
    process.env.NEXT_PUBLIC_SERVER_URL = prevServerUrl
  })

  it('generates a 1-tap wa.me reply link to the lead phone', () => {
    const url = buildLeadReplyWhatsAppLink({
      name: 'Camila Gómez',
      whatsapp: '+573001234567',
    })
    expect(url).toContain('https://wa.me/573001234567?text=')
    expect(url).toContain('Camila')
    expect(url).not.toContain(' ')
  })

  it('formats lead details, escapes HTML, and includes admin + WhatsApp links', () => {
    const msg = formatLeadTelegramMessage({
      id: 42,
      name: 'Ana <Script> & Co',
      whatsapp: '+573011208757',
      interest: 'feria',
      notes: 'Vi el collar <naranja> & verde',
      source: 'home',
    })

    expect(msg).toContain('NUEVO LEAD')
    expect(msg).toContain('Ana &lt;Script&gt; &amp; Co')
    expect(msg).toContain('Pieza vista en feria')
    expect(msg).toContain('Vi el collar &lt;naranja&gt; &amp; verde')
    expect(msg).toContain('https://wa.me/573011208757?text=')
    expect(msg).toContain('https://nenufar-two.vercel.app/admin/collections/leads/42')
  })

  it('handles optional notes cleanly without empty blocks', () => {
    const msg = formatLeadTelegramMessage({
      id: 7,
      name: 'Laura',
      whatsapp: '+573009998877',
      interest: 'collares',
    })

    expect(msg).toContain('Collares')
    expect(msg).not.toContain('<b>Mensaje:</b>')
  })
})
