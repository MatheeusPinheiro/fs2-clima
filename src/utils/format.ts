// Utilitários de formatação (PRD 4.7).
//
// IMPORTANTE (RN-08): `current.time` e `hourly.time` chegam da Open-Meteo já no
// horário local da cidade e SEM offset ("2026-12-25T17:45"). Se passarem por
// `new Date(iso)`, o navegador os interpreta no próprio fuso e a hora exibida
// fica errada. Por isso tudo aqui faz parse manual da string.

import type { HourlyPoint } from '../types/weather'

interface LocalDateTime {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

const ISO_LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/

function parseLocalIso(iso: string): LocalDateTime | null {
  const match = ISO_LOCAL.exec(iso)
  if (!match) return null
  const [year, month, day, hour, minute] = match.slice(1).map(Number)
  return { year, month, day, hour, minute }
}

const pad2 = (n: number): string => String(n).padStart(2, '0')

const weekdayFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' })

/** "2026-12-25T17:45" → "sexta-feira, 25/12/2026". String inválida → "". */
export function formatDate(isoLocal: string): string {
  const parts = parseLocalIso(isoLocal)
  if (!parts) return ''
  const { year, month, day } = parts
  // Data "neutra" em UTC só para descobrir o dia da semana, sem depender do fuso do navegador.
  const weekday = weekdayFormatter.format(new Date(Date.UTC(year, month - 1, day)))
  return `${weekday}, ${pad2(day)}/${pad2(month)}/${year}`
}

/** "2026-12-25T17:45" → "17:45". String inválida → "". */
export function formatTime(isoLocal: string): string {
  const parts = parseLocalIso(isoLocal)
  if (!parts) return ''
  return `${pad2(parts.hour)}:${pad2(parts.minute)}`
}

const numberFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

/** Unidades que ficam coladas ao número ("90%", "165°"). As demais levam espaço ("6,5 °C"). */
const UNITS_WITHOUT_SPACE = new Set(['%', '°'])

/** (6.5, "°C") → "6,5 °C"; (90, "%") → "90%". Unidade vazia → só o número. */
export function formatValue(value: number, unit: string): string {
  const formatted = numberFormatter.format(value)
  if (!unit) return formatted
  return UNITS_WITHOUT_SPACE.has(unit) ? `${formatted}${unit}` : `${formatted} ${unit}`
}

const CARDINALS = [
  'N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE',
  'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO',
] as const

/** Graus → ponto cardeal em 16 direções (PT-BR). Ex.: 165 → "SSE". */
export function toCardinal(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360
  const index = Math.round(normalized / 22.5) % CARDINALS.length
  return CARDINALS[index]
}

/**
 * Retorna até `count` pontos a partir da hora cheia de `currentTime`
 * (ex.: "2026-12-25T17:45" → começa em "2026-12-25T17:00").
 * Como as strings ISO locais têm o mesmo formato, a comparação lexicográfica
 * equivale à cronológica.
 */
export function nextHours(hourly: HourlyPoint[], currentTime: string, count = 24): HourlyPoint[] {
  const parts = parseLocalIso(currentTime)
  if (!parts || count <= 0) return []
  const { year, month, day, hour } = parts
  const startTime = `${year}-${pad2(month)}-${pad2(day)}T${pad2(hour)}:00`
  const startIndex = hourly.findIndex((point) => point.time >= startTime)
  if (startIndex === -1) return []
  return hourly.slice(startIndex, startIndex + count)
}
