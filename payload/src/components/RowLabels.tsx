'use client'

export const OfficeRowLabel = ({ data, rowNumber }: { data: any; rowNumber: number }) => {
  return data?.name || `Office ${(rowNumber ?? 0) + 1}`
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

export const NavLinkRowLabel = ({ data, rowNumber }: { data: any; rowNumber: number }) => {
  if (data?.label && data?.path) return `${data.label} → ${data.path}`
  return data?.label || `Link ${(rowNumber ?? 0) + 1}`
}
