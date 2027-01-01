'use client'

import React, { useActionState, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Loader2, MessageCircle, Send } from 'lucide-react'

import {
  submitLeadAction,
  type SubmitLeadState,
} from '@/app/(app)/leads/submitLeadAction'
import { PRIVACY_URL } from '@/lib/consent'

const INTEREST_CHIPS = [
  { label: 'Pieza de la feria', value: 'feria' },
  { label: 'Collares', value: 'collares' },
  { label: 'Aretes', value: 'aretes' },
  { label: 'Conjuntos', value: 'conjuntos' },
  { label: 'Personalizado', value: 'personalizado' },
] as const

const INITIAL_STATE: SubmitLeadState = { status: 'idle' }

interface LeadCaptureFormProps {
  source?: 'home' | 'feria-qr' | 'shop'
  whatsappFallbackUrl?: string
}

export function LeadCaptureForm({
  source = 'home',
  whatsappFallbackUrl,
}: LeadCaptureFormProps) {
  const [state, formAction, isPending] = useActionState(submitLeadAction, INITIAL_STATE)
  const [selectedInterest, setSelectedInterest] = useState<string>('feria')

  if (state.status === 'success') {
    return (
      <div className="w-full rounded-2xl bg-white/90 dark:bg-white/[0.06] border border-brand/25 p-6 shadow-sm space-y-4 text-left">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-serif text-xl text-foreground">
              ¡Gracias, {state.leadName}!
            </h3>
            <p className="text-sm text-muted-foreground dark:text-white/80 leading-relaxed">
              {state.duplicate
                ? 'Ya tenemos tus datos registrados. Shirley te escribirá muy pronto por WhatsApp.'
                : 'Shirley recibió tu contacto y te escribirá pronto por WhatsApp para mostrarte las piezas disponibles.'}
            </p>
          </div>
        </div>

        {whatsappFallbackUrl && (
          <a
            href={whatsappFallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-semibold bg-[#25D366] hover:bg-[#1EB858] text-white transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Escribir ahora por WhatsApp
          </a>
        )}
      </div>
    )
  }

  return (
    <form
      action={formAction}
      className="w-full rounded-2xl bg-white/90 dark:bg-white/[0.06] border border-brand/20 dark:border-white/15 p-5 sm:p-6 shadow-sm space-y-4 text-left backdrop-blur-sm"
    >
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="interest" value={selectedInterest} />

      <div className="space-y-1">
        <h3 className="font-serif text-lg sm:text-xl text-foreground">
          Déjanos tu WhatsApp
        </h3>
        <p className="text-xs text-muted-foreground dark:text-white/70 leading-relaxed">
          ¿Viste una pieza en la feria que no aparece aquí o buscas algo a tu medida? Te escribimos directo.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="lead-name"
            className="block text-[11px] font-semibold uppercase tracking-wider text-foreground/80"
          >
            Tu nombre *
          </label>
          <input
            id="lead-name"
            name="name"
            type="text"
            required
            minLength={2}
            placeholder="Ej. María José"
            autoComplete="name"
            className="w-full rounded-xl border border-brand/20 bg-white dark:bg-black/25 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="lead-whatsapp"
            className="block text-[11px] font-semibold uppercase tracking-wider text-foreground/80"
          >
            Tu WhatsApp *
          </label>
          <input
            id="lead-whatsapp"
            name="whatsapp"
            type="tel"
            required
            placeholder="Ej. 301 234 5678"
            autoComplete="tel"
            className="w-full rounded-xl border border-brand/20 bg-white dark:bg-black/25 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-foreground/80">
          ¿Qué te llamó la atención?
        </span>
        <div className="flex flex-wrap gap-1.5">
          {INTEREST_CHIPS.map((chip) => {
            const active = selectedInterest === chip.value
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => setSelectedInterest(chip.value)}
                className={`rounded-full px-3 py-1 text-xs transition-all cursor-pointer border ${
                  active
                    ? 'bg-brand text-white border-brand font-medium shadow-xs'
                    : 'bg-transparent text-foreground/80 border-brand/20 hover:border-brand/50'
                }`}
              >
                {chip.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="lead-notes"
          className="block text-[11px] font-semibold uppercase tracking-wider text-foreground/80"
        >
          Nota corta (opcional)
        </label>
        <input
          id="lead-notes"
          name="notes"
          type="text"
          maxLength={500}
          placeholder="Ej. El collar naranja con mariposa de la feria"
          className="w-full rounded-xl border border-brand/20 bg-white dark:bg-black/25 px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <label className="flex items-start gap-2.5 text-[11px] leading-relaxed text-muted-foreground dark:text-white/70 cursor-pointer">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 h-4 w-4 rounded border-brand/30 text-brand focus:ring-brand/30 shrink-0 accent-[#E91E8C]"
        />
        <span>
          Autorizo a Nenúfar a contactarme por WhatsApp sobre piezas disponibles y encargos (Ley 1581).{' '}
          <Link href={PRIVACY_URL} className="underline hover:text-brand">
            Ver privacidad
          </Link>
          .
        </span>
      </label>

      {state.status === 'error' && state.errorMessage && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-3.5 py-2 text-xs text-red-700 dark:text-red-300"
        >
          {state.errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 w-full rounded-full px-6 py-3 text-xs uppercase tracking-[0.2em] font-semibold bg-brand hover:bg-brand-dark disabled:opacity-60 text-white shadow-[0_4px_20px_rgba(233,30,140,0.3)] hover:shadow-[0_6px_28px_rgba(233,30,140,0.45)] transition-all duration-300 cursor-pointer active:scale-[0.99]"
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Enviando...
          </>
        ) : (
          <>
            <Send className="w-3.5 h-3.5" />
            Quiero que Shirley me escriba
          </>
        )}
      </button>
    </form>
  )
}
