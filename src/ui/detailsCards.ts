// Cards de detalhes (PRD 2.5 — Cards; 4.4; 5.3; 5.4; RF-08; RN-07).

import type { WeatherData } from '../types/weather'
import { formatValue, toCardinal } from '../utils/format'
import { el } from './dom'
import { createIcon, type AnyIconKey } from './icons'

function card(icon: AnyIconKey, label: string, value: string, extra?: HTMLElement): HTMLElement {
  return el(
    'article',
    'flex flex-col gap-3 rounded-card bg-surface p-5 shadow-sm',
    el(
      'h3',
      'flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted',
      createIcon(icon, 'size-5'),
      label,
    ),
    el('p', 'text-2xl font-semibold text-text', value),
    extra,
  )
}

/**
 * Direção do vento. A Open-Meteo informa de onde o vento VEM (convenção meteorológica:
 * 0° = vem do norte). A seta aponta para onde ele VAI, então gira `direção + 180°`.
 * O SVG `arrow` aponta para cima (0°) sem rotação.
 */
function windDirection(degrees: number, unit: string): HTMLElement {
  const arrow = createIcon('arrow', 'size-4 text-primary')
  arrow.style.transform = `rotate(${(degrees + 180) % 360}deg)`
  return el(
    'p',
    'flex items-center gap-1.5 text-sm text-muted',
    arrow,
    `${formatValue(degrees, unit)} ${toCardinal(degrees)}`,
  )
}

export function createDetailsCards({ current, units }: WeatherData): HTMLElement {
  const cards: HTMLElement[] = [
    card('thermometer', 'Sensação térmica', formatValue(current.apparentTemperature, units.apparentTemperature)),
    card('droplet', 'Umidade', formatValue(current.humidity, units.humidity)),
    card(
      'wind',
      'Vento',
      formatValue(current.windSpeed, units.windSpeed),
      windDirection(current.windDirection, units.windDirection),
    ),
    card(
      'umbrella',
      'Probabilidade de chuva',
      formatValue(current.precipitationProbability, units.precipitationProbability),
    ),
  ]

  // Opcional (PRD 4.4): só aparece se a API mandar o valor.
  if (current.precipitation !== undefined) {
    cards.push(card('rain', 'Precipitação', formatValue(current.precipitation, units.precipitation ?? '')))
  }

  return el(
    'section',
    'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3',
    el('h2', 'sr-only', 'Detalhes do clima'),
    ...cards,
  )
}
