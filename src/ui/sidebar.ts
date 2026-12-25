// Sidebar / card de destaque (PRD 2.5 — Sidebar; 5.3; 5.4; RF-07; RF-11).

import { getWeatherInfo } from '../constants/weatherCodes'
import type { CityWeather } from '../types/weather'
import { formatDate, formatTime, formatValue } from '../utils/format'
import { el } from './dom'
import { createIcon } from './icons'

const GRADIENT = {
  day: 'from-day-from to-day-to',
  night: 'from-night-from to-night-to',
} as const

export function createSidebar({ location, weather }: CityWeather): HTMLElement {
  const { current, units } = weather
  const condition = getWeatherInfo(current.weatherCode, current.isDay)

  const dayNightBadge = el(
    'span',
    'inline-flex items-center gap-1.5 self-start rounded-full bg-black/20 px-3 py-1 text-sm font-medium',
    createIcon(current.isDay ? 'sun' : 'moon', 'size-4'),
    current.isDay ? 'Dia' : 'Noite',
  )

  const conditionBlock = el(
    'div',
    'flex flex-col items-start gap-2',
    createIcon(condition.icon, 'size-24'),
    el('p', 'text-lg font-medium', condition.label),
  )

  const temperature = el(
    'p',
    'text-6xl font-light leading-none tracking-tight whitespace-nowrap sm:text-7xl',
    formatValue(current.temperature, units.temperature),
  )

  const time = el('time', 'block text-sm text-white/90', `${formatDate(current.time)} · ${formatTime(current.time)}`)
  time.dateTime = current.time

  const place = el(
    'div',
    'flex flex-col gap-1',
    el('h2', 'text-xl font-semibold break-words', `${location.name}, ${location.countryCode}`),
    time,
  )

  const aside = el(
    'aside',
    [
      'flex flex-col gap-6 rounded-card bg-linear-to-b p-6 text-white shadow-sm',
      'transition-colors duration-500 motion-reduce:transition-none',
      current.isDay ? GRADIENT.day : GRADIENT.night,
    ].join(' '),
    dayNightBadge,
    conditionBlock,
    temperature,
    place,
  )
  aside.setAttribute('aria-label', 'Resumo do clima')
  return aside
}
