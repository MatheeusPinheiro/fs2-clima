import { describe, expect, it } from 'vitest'
import forecastFixture from '../services/__fixtures__/forecast.json'
import geocodingFixture from '../services/__fixtures__/geocoding.json'
import { parseForecast, parseGeocoding } from './validate'

/** Cópia profunda para cada teste poder alterar o fixture sem afetar os outros. */
const clone = <T>(value: T): T => structuredClone(value)

type Mutable = Record<string, unknown>

describe('parseGeocoding', () => {
  it('converte o fixture válido em CityLocation', () => {
    expect(parseGeocoding(geocodingFixture)).toEqual({
      name: 'Berlin',
      latitude: 52.52437,
      longitude: 13.41053,
      timezone: 'Europe/Berlin',
      countryCode: 'DE',
    })
  })

  it.each([
    ['objeto vazio', {}],
    ['results vazio', { results: [] }],
    ['results não é array', { results: 'Berlin' }],
    ['primeiro resultado não é objeto', { results: [null] }],
  ])('%s → null', (_, raw) => {
    expect(parseGeocoding(raw)).toBeNull()
  })

  it.each(['name', 'latitude', 'longitude', 'timezone', 'country_code'])(
    'sem o campo obrigatório "%s" → null',
    (field) => {
      const raw = clone(geocodingFixture)
      delete (raw.results[0] as Mutable)[field]
      expect(parseGeocoding(raw)).toBeNull()
    },
  )

  it.each([
    ['name vazio', 'name', '  '],
    ['latitude como string', 'latitude', '52.5'],
    ['longitude NaN', 'longitude', Number.NaN],
    ['timezone vazio', 'timezone', ''],
  ])('%s → null', (_, field, value) => {
    const raw = clone(geocodingFixture)
    ;(raw.results[0] as Mutable)[field] = value
    expect(parseGeocoding(raw)).toBeNull()
  })

  it.each([null, undefined, 'texto', 123, []])('entrada %j → null sem lançar exceção', (raw) => {
    expect(() => parseGeocoding(raw)).not.toThrow()
    expect(parseGeocoding(raw)).toBeNull()
  })
})

describe('parseForecast', () => {
  it('converte o fixture válido em WeatherData', () => {
    const result = parseForecast(forecastFixture)
    expect(result).not.toBeNull()
    expect(result?.current).toEqual({
      time: '2026-12-25T17:45',
      temperature: 6.5,
      apparentTemperature: 4.1,
      humidity: 90,
      isDay: false,
      windSpeed: 8.2,
      windDirection: 165,
      precipitationProbability: 5,
      precipitation: 0,
      weatherCode: 51,
    })
    expect(result?.units).toEqual({
      temperature: '°C',
      apparentTemperature: '°C',
      humidity: '%',
      windSpeed: 'km/h',
      windDirection: '°',
      precipitationProbability: '%',
      precipitation: 'mm',
    })
    expect(result?.hourly).toHaveLength(24)
    expect(result?.hourly[0]).toEqual({ time: '2026-12-25T00:00', temperature: 5.7 })
    expect(result?.hourlyUnit).toBe('°C')
  })

  it('is_day = 1 → isDay true', () => {
    const raw = clone(forecastFixture)
    raw.current.is_day = 1
    expect(parseForecast(raw)?.current.isDay).toBe(true)
  })

  it.each([
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'is_day',
    'wind_speed_10m',
    'wind_direction_10m',
    'precipitation_probability',
    'time',
  ])('sem o campo obrigatório current.%s → null', (field) => {
    const raw = clone(forecastFixture)
    delete (raw.current as Mutable)[field]
    expect(parseForecast(raw)).toBeNull()
  })

  it.each([
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'is_day',
    'wind_speed_10m',
    'wind_direction_10m',
    'precipitation_probability',
  ])('sem a unidade obrigatória current_units.%s → null', (field) => {
    const raw = clone(forecastFixture)
    delete (raw.current_units as Mutable)[field]
    expect(parseForecast(raw)).toBeNull()
  })

  it.each([2, -1, true, '1'])('is_day = %j → null', (value) => {
    const raw = clone(forecastFixture)
    ;(raw.current as Mutable).is_day = value
    expect(parseForecast(raw)).toBeNull()
  })

  it('valor obrigatório não numérico → null', () => {
    const raw = clone(forecastFixture)
    ;(raw.current as Mutable).temperature_2m = '6.5'
    expect(parseForecast(raw)).toBeNull()
  })

  it.each(['current', 'current_units'])('sem o bloco "%s" → null', (block) => {
    const raw = clone(forecastFixture) as Mutable
    delete raw[block]
    expect(parseForecast(raw)).toBeNull()
  })

  it('sem weather_code → válido, com weatherCode undefined', () => {
    const raw = clone(forecastFixture)
    delete (raw.current as Mutable).weather_code
    const result = parseForecast(raw)
    expect(result).not.toBeNull()
    expect(result?.current.weatherCode).toBeUndefined()
  })

  it('sem precipitation → válido, sem precipitation em current e units', () => {
    const raw = clone(forecastFixture)
    delete (raw.current as Mutable).precipitation
    const result = parseForecast(raw)
    expect(result).not.toBeNull()
    expect(result?.current.precipitation).toBeUndefined()
    expect(result?.units.precipitation).toBeUndefined()
  })

  it('sem hourly → válido, com hourly vazio', () => {
    const raw = clone(forecastFixture) as Mutable
    delete raw.hourly
    const result = parseForecast(raw)
    expect(result).not.toBeNull()
    expect(result?.hourly).toEqual([])
  })

  it('hourly com arrays de tamanhos diferentes → válido, com hourly vazio', () => {
    const raw = clone(forecastFixture)
    raw.hourly.temperature_2m.pop()
    const result = parseForecast(raw)
    expect(result).not.toBeNull()
    expect(result?.hourly).toEqual([])
  })

  it('hourly com valor inválido → válido, com hourly vazio', () => {
    const raw = clone(forecastFixture)
    ;(raw.hourly.temperature_2m as unknown[])[3] = null
    expect(parseForecast(raw)?.hourly).toEqual([])
  })

  it.each([null, undefined, 'texto', 123, []])('entrada %j → null sem lançar exceção', (raw) => {
    expect(() => parseForecast(raw)).not.toThrow()
    expect(parseForecast(raw)).toBeNull()
  })
})
