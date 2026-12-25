import { describe, expect, it } from 'vitest'
import { getWeatherInfo, WEATHER_CODES } from './weatherCodes'

// Tabela esperada copiada do PRD 4.6.
const EXPECTED: Array<[number, string]> = [
  [0, 'Céu limpo'],
  [1, 'Predominantemente limpo'],
  [2, 'Parcialmente nublado'],
  [3, 'Nublado'],
  [45, 'Neblina'],
  [48, 'Neblina com geada'],
  [51, 'Chuvisco leve'],
  [53, 'Chuvisco moderado'],
  [55, 'Chuvisco intenso'],
  [56, 'Chuvisco congelante leve'],
  [57, 'Chuvisco congelante intenso'],
  [61, 'Chuva fraca'],
  [63, 'Chuva moderada'],
  [65, 'Chuva forte'],
  [66, 'Chuva congelante fraca'],
  [67, 'Chuva congelante forte'],
  [71, 'Neve fraca'],
  [73, 'Neve moderada'],
  [75, 'Neve forte'],
  [77, 'Grãos de neve'],
  [80, 'Pancadas de chuva fracas'],
  [81, 'Pancadas de chuva moderadas'],
  [82, 'Pancadas de chuva violentas'],
  [85, 'Pancadas de neve fracas'],
  [86, 'Pancadas de neve fortes'],
  [95, 'Trovoada'],
  [96, 'Trovoada com granizo leve'],
  [97, 'Trovoada forte'],
  [99, 'Trovoada com granizo forte'],
]

describe('getWeatherInfo', () => {
  it('o mapa tem exatamente os 29 códigos do PRD', () => {
    expect(Object.keys(WEATHER_CODES).map(Number).sort((a, b) => a - b)).toEqual(
      EXPECTED.map(([code]) => code),
    )
  })

  it.each(EXPECTED)('código %i → "%s"', (code, label) => {
    expect(getWeatherInfo(code, true).label).toBe(label)
    expect(getWeatherInfo(code, false).label).toBe(label)
  })

  it('código 0 usa sol de dia e lua à noite', () => {
    expect(getWeatherInfo(0, true).icon).toBe('sun')
    expect(getWeatherInfo(0, false).icon).toBe('moon')
  })

  it.each([1, 2])('código %i usa cloud-sun de dia e cloud-moon à noite', (code) => {
    expect(getWeatherInfo(code, true).icon).toBe('cloud-sun')
    expect(getWeatherInfo(code, false).icon).toBe('cloud-moon')
  })

  it.each([
    [3, 'cloud'],
    [45, 'fog'],
    [55, 'drizzle'],
    [63, 'rain'],
    [81, 'rain'],
    [75, 'snow'],
    [86, 'snow'],
    [99, 'storm'],
  ])('código %i usa o ícone %s (sem variante dia/noite)', (code, icon) => {
    expect(getWeatherInfo(code, true).icon).toBe(icon)
    expect(getWeatherInfo(code, false).icon).toBe(icon)
  })

  it('código desconhecido → "Condição desconhecida"', () => {
    expect(getWeatherInfo(42, true)).toEqual({ label: 'Condição desconhecida', icon: 'unknown' })
  })

  it('código ausente → "Condição indisponível"', () => {
    expect(getWeatherInfo(undefined, true)).toEqual({ label: 'Condição indisponível', icon: 'unknown' })
  })
})
