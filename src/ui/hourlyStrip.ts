// Faixa horária (PRD 2.5 — Faixa horária; 4.7; 5.3; 5.4; RF-09).

import type { WeatherData } from '../types/weather'
import { formatTime, formatValue, nextHours } from '../utils/format'
import { el } from './dom'

const HOURS_TO_SHOW = 24

/** "2026-12-25T18:00" → "18h". */
function hourLabel(isoLocal: string): string {
  const hour = Number(formatTime(isoLocal).slice(0, 2))
  return `${hour}h`
}

/** Retorna `null` quando não há dados horários: a seção não é renderizada. */
export function createHourlyStrip({ current, hourly }: WeatherData): HTMLElement | null {
  const points = nextHours(hourly, current.time, HOURS_TO_SHOW)
  if (points.length === 0) return null

  const items = points.map((point, index) => {
    const isNow = index === 0
    const time = el('time', isNow ? 'text-xs font-semibold' : 'text-xs text-muted', isNow ? 'Agora' : hourLabel(point.time))
    time.dateTime = point.time

    return el(
      'li',
      [
        'flex w-16 shrink-0 snap-start flex-col items-center gap-1 rounded-xl py-3 shadow-sm',
        isNow ? 'bg-primary text-white' : 'bg-surface text-text',
      ].join(' '),
      time,
      // Unidade compacta: "6,5°" (o valor já é °C/°F conforme a API).
      el('span', 'text-base font-medium', formatValue(point.temperature, '°')),
    )
  })

  const list = el('ol', 'flex snap-x snap-mandatory gap-2 overflow-x-auto rounded-xl pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary', ...items)
  list.setAttribute('aria-label', `Temperatura nas próximas ${points.length} horas`)
  list.tabIndex = 0 // permite rolar pelo teclado

  return el(
    'section',
    'flex min-w-0 flex-col gap-3',
    el('h2', 'text-sm font-semibold text-text', 'Próximas 24 horas'),
    list,
  )
}
