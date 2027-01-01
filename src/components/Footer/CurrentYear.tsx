'use client'

import React from 'react'

export function CurrentYear({ fallbackYear }: { fallbackYear: string }) {
  const year = typeof window !== 'undefined' ? new Date().getFullYear().toString() : fallbackYear

  return <span suppressHydrationWarning>{year}</span>
}
