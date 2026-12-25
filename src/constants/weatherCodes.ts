// Mapa de Weather Code (WMO) → label PT-BR e ícone (PRD 4.6, RN-09).

/** Ícones que representam condições do tempo. */
export type IconKey =
  | 'sun'
  | 'moon'
  | 'cloud-sun'
  | 'cloud-moon'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'unknown'

/** Ícone base; `clear` e `partly` ganham variante dia/noite. */
type BaseIcon = 'clear' | 'partly' | Exclude<IconKey, 'sun' | 'moon' | 'cloud-sun' | 'cloud-moon'>

interface WeatherCodeEntry {
  label: string
  icon: BaseIcon
}

export interface WeatherInfo {
  label: string
  icon: IconKey
}

export const WEATHER_CODES: Readonly<Record<number, WeatherCodeEntry>> = {
  0: { label: 'Céu limpo', icon: 'clear' },
  1: { label: 'Predominantemente limpo', icon: 'partly' },
  2: { label: 'Parcialmente nublado', icon: 'partly' },
  3: { label: 'Nublado', icon: 'cloud' },
  45: { label: 'Neblina', icon: 'fog' },
  48: { label: 'Neblina com geada', icon: 'fog' },
  51: { label: 'Chuvisco leve', icon: 'drizzle' },
  53: { label: 'Chuvisco moderado', icon: 'drizzle' },
  55: { label: 'Chuvisco intenso', icon: 'drizzle' },
  56: { label: 'Chuvisco congelante leve', icon: 'drizzle' },
  57: { label: 'Chuvisco congelante intenso', icon: 'drizzle' },
  61: { label: 'Chuva fraca', icon: 'rain' },
  63: { label: 'Chuva moderada', icon: 'rain' },
  65: { label: 'Chuva forte', icon: 'rain' },
  66: { label: 'Chuva congelante fraca', icon: 'rain' },
  67: { label: 'Chuva congelante forte', icon: 'rain' },
  71: { label: 'Neve fraca', icon: 'snow' },
  73: { label: 'Neve moderada', icon: 'snow' },
  75: { label: 'Neve forte', icon: 'snow' },
  77: { label: 'Grãos de neve', icon: 'snow' },
  80: { label: 'Pancadas de chuva fracas', icon: 'rain' },
  81: { label: 'Pancadas de chuva moderadas', icon: 'rain' },
  82: { label: 'Pancadas de chuva violentas', icon: 'rain' },
  85: { label: 'Pancadas de neve fracas', icon: 'snow' },
  86: { label: 'Pancadas de neve fortes', icon: 'snow' },
  95: { label: 'Trovoada', icon: 'storm' },
  96: { label: 'Trovoada com granizo leve', icon: 'storm' },
  97: { label: 'Trovoada forte', icon: 'storm' },
  99: { label: 'Trovoada com granizo forte', icon: 'storm' },
}

export const UNKNOWN_CONDITION_LABEL = 'Condição desconhecida'
export const UNAVAILABLE_CONDITION_LABEL = 'Condição indisponível'

function resolveIcon(icon: BaseIcon, isDay: boolean): IconKey {
  if (icon === 'clear') return isDay ? 'sun' : 'moon'
  if (icon === 'partly') return isDay ? 'cloud-sun' : 'cloud-moon'
  return icon
}

export function getWeatherInfo(code: number | undefined, isDay: boolean): WeatherInfo {
  if (code === undefined) {
    return { label: UNAVAILABLE_CONDITION_LABEL, icon: 'unknown' }
  }
  const entry = Object.hasOwn(WEATHER_CODES, code) ? WEATHER_CODES[code] : undefined
  if (!entry) {
    return { label: UNKNOWN_CONDITION_LABEL, icon: 'unknown' }
  }
  return { label: entry.label, icon: resolveIcon(entry.icon, isDay) }
}
