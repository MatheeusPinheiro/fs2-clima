// Validação e conversão das respostas brutas da Open-Meteo em tipos de domínio
// (PRD 4.4, RN-04, RN-05, RN-07).
//
// Regra geral: qualquer campo obrigatório ausente ou inválido → `null`.
// As funções nunca lançam exceção, seja qual for a entrada.

import type {
  CityLocation,
  CurrentWeather,
  HourlyPoint,
  WeatherData,
  WeatherUnits,
} from '../types/weather'

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

/** Unidade obrigatória: precisa ser string (pode ser vazia, como a de `is_day`). */
function isUnit(value: unknown): value is string {
  return typeof value === 'string'
}

// ---------------------------------------------------------------------------
// Geocodificação
// ---------------------------------------------------------------------------

export function parseGeocoding(raw: unknown): CityLocation | null {
  if (!isRecord(raw) || !Array.isArray(raw.results) || raw.results.length === 0) return null

  const first: unknown = raw.results[0]
  if (!isRecord(first)) return null

  const { name, latitude, longitude, timezone, country_code } = first
  if (
    !isNonEmptyString(name) ||
    !isFiniteNumber(latitude) ||
    !isFiniteNumber(longitude) ||
    !isNonEmptyString(timezone) ||
    !isNonEmptyString(country_code)
  ) {
    return null
  }

  return { name, latitude, longitude, timezone, countryCode: country_code }
}

// ---------------------------------------------------------------------------
// Clima
// ---------------------------------------------------------------------------

/** Campos numéricos obrigatórios em `current`; cada um exige a unidade em `current_units`. */
const REQUIRED_NUMERIC_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'wind_speed_10m',
  'wind_direction_10m',
  'precipitation_probability',
] as const

function parseHourly(raw: UnknownRecord): { hourly: HourlyPoint[]; hourlyUnit: string } {
  const empty = { hourly: [], hourlyUnit: '' }
  const hourly = raw.hourly
  if (!isRecord(hourly)) return empty

  const { time, temperature_2m: temperatures } = hourly
  if (!Array.isArray(time) || !Array.isArray(temperatures) || time.length !== temperatures.length) {
    return empty
  }

  const points: HourlyPoint[] = []
  for (let i = 0; i < time.length; i++) {
    const t: unknown = time[i]
    const temperature: unknown = temperatures[i]
    if (!isNonEmptyString(t) || !isFiniteNumber(temperature)) return empty
    points.push({ time: t, temperature })
  }

  const units = raw.hourly_units
  const hourlyUnit = isRecord(units) && isUnit(units.temperature_2m) ? units.temperature_2m : ''
  return { hourly: points, hourlyUnit }
}

export function parseForecast(raw: unknown): WeatherData | null {
  if (!isRecord(raw)) return null

  const current = raw.current
  const units = raw.current_units
  if (!isRecord(current) || !isRecord(units)) return null

  if (!isNonEmptyString(current.time)) return null
  if (current.is_day !== 0 && current.is_day !== 1) return null
  if (!isUnit(units.is_day)) return null

  for (const field of REQUIRED_NUMERIC_FIELDS) {
    if (!isFiniteNumber(current[field]) || !isUnit(units[field])) return null
  }

  // Depois do laço, os campos já foram validados; as asserções só informam o TS.
  const parsedCurrent: CurrentWeather = {
    time: current.time,
    temperature: current.temperature_2m as number,
    apparentTemperature: current.apparent_temperature as number,
    humidity: current.relative_humidity_2m as number,
    isDay: current.is_day === 1,
    windSpeed: current.wind_speed_10m as number,
    windDirection: current.wind_direction_10m as number,
    precipitationProbability: current.precipitation_probability as number,
  }

  const parsedUnits: WeatherUnits = {
    temperature: units.temperature_2m as string,
    apparentTemperature: units.apparent_temperature as string,
    humidity: units.relative_humidity_2m as string,
    windSpeed: units.wind_speed_10m as string,
    windDirection: units.wind_direction_10m as string,
    precipitationProbability: units.precipitation_probability as string,
  }

  // Opcionais: só entram se vierem válidos (PRD 4.4).
  if (isFiniteNumber(current.precipitation) && isUnit(units.precipitation)) {
    parsedCurrent.precipitation = current.precipitation
    parsedUnits.precipitation = units.precipitation
  }
  if (isFiniteNumber(current.weather_code)) {
    parsedCurrent.weatherCode = current.weather_code
  }

  const { hourly, hourlyUnit } = parseHourly(raw)

  return { current: parsedCurrent, units: parsedUnits, hourly, hourlyUnit }
}
