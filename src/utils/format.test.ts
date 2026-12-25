import { afterEach, describe, expect, it, vi } from 'vitest'
import type { HourlyPoint } from '../types/weather'
import { formatDate, formatTime, formatValue, nextHours, toCardinal } from './format'

const pad2 = (n: number): string => String(n).padStart(2, '0')

/** 7 dias de pontos horários a partir de 25/12/2026 00:00 (168 pontos, como o padrão da API). */
function buildHourly(days = 7): HourlyPoint[] {
  const points: HourlyPoint[] = []
  for (let d = 0; d < days; d++) {
    // Date.UTC só para avançar os dias; a string final é montada à mão, sem fuso.
    const date = new Date(Date.UTC(2026, 11, 25 + d))
    const prefix = `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
    for (let h = 0; h < 24; h++) {
      points.push({ time: `${prefix}T${pad2(h)}:00`, temperature: h })
    }
  }
  return points
}

describe('formatDate', () => {
  it('formata dia da semana e data DD/MM/AAAA', () => {
    expect(formatDate('2026-12-25T17:45')).toBe('sexta-feira, 25/12/2026')
  })

  it('não muda de dia perto da meia-noite (sem conversão de fuso)', () => {
    expect(formatDate('2026-12-25T00:15')).toBe('sexta-feira, 25/12/2026')
    expect(formatDate('2026-12-25T23:59')).toBe('sexta-feira, 25/12/2026')
    expect(formatDate('2027-01-01T00:00')).toBe('sexta-feira, 01/01/2027')
  })

  it('string inválida → ""', () => {
    expect(formatDate('ontem')).toBe('')
  })
})

describe('formatTime', () => {
  it('extrai HH:MM', () => {
    expect(formatTime('2026-12-25T17:45')).toBe('17:45')
    expect(formatTime('2026-12-25T00:00')).toBe('00:00')
  })

  it('string inválida → ""', () => {
    expect(formatTime('')).toBe('')
  })
})

describe('formatValue', () => {
  it('usa vírgula decimal e espaço antes da unidade', () => {
    expect(formatValue(6.5, '°C')).toBe('6,5 °C')
    expect(formatValue(8.2, 'km/h')).toBe('8,2 km/h')
    expect(formatValue(0, 'mm')).toBe('0 mm')
  })

  it('cola % e ° ao número', () => {
    expect(formatValue(90, '%')).toBe('90%')
    expect(formatValue(165, '°')).toBe('165°')
  })

  it('negativos e arredondamento para 1 casa', () => {
    expect(formatValue(-3.25, '°C')).toBe('-3,3 °C')
  })

  it('unidade vazia → só o número', () => {
    expect(formatValue(1.5, '')).toBe('1,5')
  })
})

describe('toCardinal', () => {
  it.each([
    [0, 'N'],
    [360, 'N'],
    [90, 'L'],
    [165, 'SSE'],
    [180, 'S'],
    [270, 'O'],
    [337.5, 'NNO'],
    [350, 'N'],
    [-90, 'O'],
  ])('%f° → %s', (degrees, expected) => {
    expect(toCardinal(degrees)).toBe(expected)
  })
})

describe('nextHours', () => {
  const hourly = buildHourly()

  it('a série de teste tem 168 pontos, como o padrão da API', () => {
    expect(hourly).toHaveLength(168)
    expect(hourly[167].time).toBe('2026-12-31T23:00')
  })

  it('retorna 24 pontos a partir da hora cheia atual', () => {
    const result = nextHours(hourly, '2026-12-25T17:45', 24)
    expect(result).toHaveLength(24)
    expect(result[0].time).toBe('2026-12-25T17:00')
    expect(result[23].time).toBe('2026-12-26T16:00')
  })

  it('perto do fim da série, retorna menos de 24 sem quebrar', () => {
    const result = nextHours(hourly, '2026-12-31T20:10', 24)
    expect(result).toHaveLength(4)
    expect(result[0].time).toBe('2026-12-31T20:00')
  })

  it('hora atual depois do fim da série → []', () => {
    expect(nextHours(hourly, '2027-02-01T00:00', 24)).toEqual([])
  })

  it('série vazia ou hora inválida → []', () => {
    expect(nextHours([], '2026-12-25T17:45', 24)).toEqual([])
    expect(nextHours(hourly, 'invalido', 24)).toEqual([])
  })
})

describe('independência do fuso do ambiente (RN-08)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  // O Node recarrega o fuso quando process.env.TZ muda, e vi.stubEnv faz essa troca.
  // Funciona também no Windows, onde prefixar `TZ=...` no Git Bash não chega ao processo.
  it.each([
    ['Asia/Tokyo', -540],
    ['America/Sao_Paulo', 180],
    ['UTC', 0],
  ])('resultados iguais com TZ=%s', (tz, expectedOffset) => {
    vi.stubEnv('TZ', tz)
    expect(new Date(Date.UTC(2026, 11, 25)).getTimezoneOffset()).toBe(expectedOffset)

    expect(formatDate('2026-12-25T23:30')).toBe('sexta-feira, 25/12/2026')
    expect(formatDate('2026-12-25T00:30')).toBe('sexta-feira, 25/12/2026')
    expect(formatTime('2026-12-25T23:30')).toBe('23:30')
    expect(nextHours(buildHourly(), '2026-12-25T23:30', 1)[0].time).toBe('2026-12-25T23:00')
  })
})
