import type { Lang } from './types'

const TZ = 'Africa/Algiers'

export function todayIso(offsetDays = 0): string {
  const date = new Date(Date.now() + offsetDays * 86_400_000)
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function nowTime(): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date())
}

const numberFormatter = new Intl.NumberFormat('en-US')

export function formatNumber(value: number): string {
  return numberFormatter.format(Math.round(value))
}

export function formatDZD(value: number): string {
  return `${numberFormatter.format(Math.round(value))} DZD`
}

export function formatCompactDZD(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 2 })}M DZD`
  }
  if (Math.abs(value) >= 1_000) {
    return `${(value / 1_000).toLocaleString('en-US', { maximumFractionDigits: 0 })}k DZD`
  }
  return formatDZD(value)
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${rest}`
}

const LOCALES: Record<Lang, string> = {
  en: 'en-GB',
  fr: 'fr-FR',
  ar: 'ar-DZ-u-nu-latn',
}

export function formatDateShort(iso: string, lang: Lang = 'en'): string {
  const date = new Date(`${iso}T12:00:00Z`)
  return new Intl.DateTimeFormat(LOCALES[lang], {
    timeZone: 'UTC',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function formatLongDate(lang: Lang = 'en'): string {
  return new Intl.DateTimeFormat(LOCALES[lang], {
    timeZone: TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}

export function todayParts(lang: Lang = 'en') {
  const now = new Date()
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(LOCALES[lang], { timeZone: TZ, ...options }).format(now)
  return {
    day: format({ day: '2-digit' }),
    weekday: format({ weekday: 'long' }),
    monthYear: format({ month: 'long', year: 'numeric' }),
  }
}

export function formatDateRange(fromIso: string, toIso: string, lang: Lang = 'en'): string {
  if (fromIso === toIso) return formatDateShort(fromIso, lang)
  return `${formatDateShort(fromIso, lang)} → ${formatDateShort(toIso, lang)}`
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

const AVATAR_TONES = ['#6030B5', '#C18A55', '#249FAD', '#9371D8', '#83A88D', '#D6A34C']

export function avatarDataUri(name: string, color?: string): string {
  const initialsText = initials(name)
  const hash = Array.from(name).reduce((total, char) => total + char.charCodeAt(0), 0)
  const background = color ?? AVATAR_TONES[hash % AVATAR_TONES.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="${background}"/><text x="48" y="57" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="600" fill="#ffffff" text-anchor="middle">${initialsText}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
