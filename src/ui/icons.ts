// Registro de ícones SVG locais (PRD 5.5).
// Os SVGs são assets do próprio projeto, então podem ir via innerHTML sem violar a RNF-08.

import type { IconKey } from '../constants/weatherCodes'

import arrow from '../assets/icons/arrow.svg?raw'
import cloudMoon from '../assets/icons/cloud-moon.svg?raw'
import cloudSun from '../assets/icons/cloud-sun.svg?raw'
import cloud from '../assets/icons/cloud.svg?raw'
import drizzle from '../assets/icons/drizzle.svg?raw'
import droplet from '../assets/icons/droplet.svg?raw'
import fog from '../assets/icons/fog.svg?raw'
import moon from '../assets/icons/moon.svg?raw'
import rain from '../assets/icons/rain.svg?raw'
import search from '../assets/icons/search.svg?raw'
import snow from '../assets/icons/snow.svg?raw'
import storm from '../assets/icons/storm.svg?raw'
import sun from '../assets/icons/sun.svg?raw'
import thermometer from '../assets/icons/thermometer.svg?raw'
import umbrella from '../assets/icons/umbrella.svg?raw'
import unknown from '../assets/icons/unknown.svg?raw'
import wind from '../assets/icons/wind.svg?raw'

/** Ícones de interface (além das condições do tempo). */
export type ExtraIconKey = 'thermometer' | 'droplet' | 'wind' | 'arrow' | 'umbrella' | 'search'

export type AnyIconKey = IconKey | ExtraIconKey

// `Record<AnyIconKey, string>`: se faltar um SVG para algum IconKey, o TypeScript acusa erro.
const ICONS: Record<AnyIconKey, string> = {
  sun,
  moon,
  'cloud-sun': cloudSun,
  'cloud-moon': cloudMoon,
  cloud,
  fog,
  drizzle,
  rain,
  snow,
  storm,
  unknown,
  thermometer,
  droplet,
  wind,
  arrow,
  umbrella,
  search,
}

export const ICON_KEYS = Object.keys(ICONS) as AnyIconKey[]

/**
 * Cria um ícone decorativo: `<span aria-hidden="true">` com o SVG ocupando 100% do span.
 * O tamanho e a cor vêm de `className` (ex.: "size-6 text-muted").
 */
export function createIcon(key: AnyIconKey, className = 'size-6'): HTMLElement {
  const span = document.createElement('span')
  span.className = `icon inline-block shrink-0 ${className}`
  span.setAttribute('aria-hidden', 'true')
  span.innerHTML = ICONS[key].trim() // sem a quebra de linha final do arquivo, que poluiria o textContent
  return span
}
