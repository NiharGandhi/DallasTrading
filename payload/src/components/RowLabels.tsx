'use client'

import { useRowLabel } from '@payloadcms/ui'

export const OfficeRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ officeName?: string; name?: string; phoneNumber?: string }>()
  const office = data?.officeName?.trim() || data?.name?.trim()
  return [office, data?.phoneNumber?.trim()].filter(Boolean).join(' · ') || `Office ${(rowNumber ?? 0) + 1}`
}

export const StatRowLabel = ({ data, rowNumber }: { data: any; rowNumber: number }) => {
  if (data?.number && data?.label) return `${data.number} — ${data.label}`
  return data?.number || `Stat ${(rowNumber ?? 0) + 1}`
}

export const CardRowLabel = ({ data, rowNumber }: { data: any; rowNumber: number }) => {
  return data?.title || `Card ${(rowNumber ?? 0) + 1}`
}

export const ParagraphRowLabel = ({ data, rowNumber }: { data: any; rowNumber: number }) => {
  const text: string = data?.text || ''
  return text.length > 50 ? text.slice(0, 50) + '…' : text || `Paragraph ${(rowNumber ?? 0) + 1}`
}

export const ImageRowLabel = ({ data, rowNumber }: { data: any; rowNumber: number }) => {
  return data?.image?.filename || `Image ${(rowNumber ?? 0) + 1}`
}

export const NavLinkRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ label?: string; path?: string }>()
  const label = data?.label?.trim() || `Link ${(rowNumber ?? 0) + 1}`
  return data?.path ? `${label} → ${data.path}` : label
}
