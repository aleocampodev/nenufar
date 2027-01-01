import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'

export const LEAD_INTEREST_OPTIONS = [
  { label: 'Pieza vista en feria', value: 'feria' },
  { label: 'Collares', value: 'collares' },
  { label: 'Aretes', value: 'aretes' },
  { label: 'Conjuntos', value: 'conjuntos' },
  { label: 'Joya personalizada', value: 'personalizado' },
  { label: 'Otro / Catálogo general', value: 'otro' },
] as const

export const LEAD_SOURCE_OPTIONS = [
  { label: 'Home (#contacto)', value: 'home' },
  { label: 'Feria (QR)', value: 'feria-qr' },
  { label: 'Catálogo (/shop)', value: 'shop' },
  { label: 'Registro manual', value: 'manual' },
] as const

export const LEAD_STATUS_OPTIONS = [
  { label: 'Nuevo', value: 'new' },
  { label: 'Contactado', value: 'contacted' },
  { label: 'Convertido (Venta)', value: 'converted' },
  { label: 'Archivado', value: 'archived' },
] as const

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: {
    singular: 'Lead',
    plural: 'Leads',
  },
  admin: {
    group: 'Gestión de Pedidos',
    useAsTitle: 'name',
    defaultColumns: ['name', 'whatsapp', 'interest', 'status', 'source', 'createdAt'],
    description: 'Mini-CRM de potenciales clientas capturadas desde la web y ferias',
  },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOnly,
    update: adminOnly,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nombre',
      required: true,
    },
    {
      name: 'whatsapp',
      type: 'text',
      label: 'WhatsApp',
      required: true,
      index: true,
      admin: {
        description: 'Formato normalizado E.164 (ej. +573011208757)',
      },
    },
    {
      name: 'interest',
      type: 'select',
      label: 'Interés principal',
      options: [...LEAD_INTEREST_OPTIONS],
      defaultValue: 'feria',
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Mensaje / Pieza de interés',
      admin: {
        description: 'Nota opcional dejada por la visitante (ej. pieza vista en feria o colores)',
      },
    },
    {
      name: 'status',
      type: 'select',
      label: 'Estado del seguimiento',
      required: true,
      defaultValue: 'new',
      options: [...LEAD_STATUS_OPTIONS],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'source',
      type: 'select',
      label: 'Origen',
      required: true,
      defaultValue: 'home',
      options: [...LEAD_SOURCE_OPTIONS],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'adminNotes',
      type: 'textarea',
      label: 'Notas internas de Shirley',
      admin: {
        description: 'Seguimiento interno (solo visible en el panel admin)',
      },
    },
    {
      name: 'consentAccepted',
      type: 'checkbox',
      label: 'Consentimiento Ley 1581 aceptado',
      required: true,
      defaultValue: false,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'consentTimestamp',
      type: 'date',
      label: 'Fecha de consentimiento',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
  ],
}
