// Módulo OpenMeteo — ÚNICO ponto de acesso à API (PRD 4.3, RNF-05).
//
// Regras:
// - Valida os parâmetros de entrada; se faltar algum, retorna `null` sem requisitar.
// - Valida a resposta (via utils/validate); campo obrigatório ausente → `null`.
// - Nunca lança exceção: rede, HTTP ≠ 2xx, JSON inválido, abort e timeout → `null`.
// - Aceita `AbortSignal` opcional para cancelamento (RN-06) e aplica timeout de 10 s (RNF-07).

import type { CityLocation, CityWeather, WeatherData } from '../types/weather'
import { parseForecast, parseGeocoding } from '../utils/validate'

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

export const REQUEST_TIMEOUT_MS = 10_000

const CURRENT_FIELDS = [
  'precipitation_probability',
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'wind_speed_10m',
  'wind_direction_10m',
  'precipitation',
  'weather_code',
].join(',')

/** GET + JSON com timeout e cancelamento. Qualquer falha → `null`. */
async function fetchJson(url: URL, signal?: AbortSignal): Promise<unknown> {
  if (signal?.aborted) return null

  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout

  try {
    const response = await fetch(url, { signal: combined })
    if (!response.ok) return null
    return (await response.json()) as unknown
  } catch {
    // Erro de rede, abort, timeout ou JSON inválido.
    return null
  }
}

/** Nome da cidade → latitude, longitude, timezone e país (RN-02, RN-03, RN-04). */
export async function geocodeCity(name: string, signal?: AbortSignal): Promise<CityLocation | null> {
  const term = typeof name === 'string' ? name.trim() : ''
  if (!term) return null

  const url = new URL(GEOCODING_URL)
  url.search = new URLSearchParams({
    name: term,
    count: '1',
    language: 'pt',
    format: 'json',
  }).toString()

  const raw = await fetchJson(url, signal)
  return raw === null ? null : parseGeocoding(raw)
}

/** Coordenadas + timezone → clima atual e temperatura horária (RN-05). */
export async function getWeather(
  latitude: number,
  longitude: number,
  timezone: string,
  signal?: AbortSignal,
): Promise<WeatherData | null> {
  const tz = typeof timezone === 'string' ? timezone.trim() : ''
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !tz) return null

  const url = new URL(FORECAST_URL)
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: 'temperature_2m',
    current: CURRENT_FIELDS,
    timezone: tz,
  }).toString()

  const raw = await fetchJson(url, signal)
  return raw === null ? null : parseForecast(raw)
}

/** Orquestra as duas chamadas; é a única função usada pela UI (PRD 2.2). */
export async function searchCityWeather(name: string, signal?: AbortSignal): Promise<CityWeather | null> {
  const location = await geocodeCity(name, signal)
  if (!location || signal?.aborted) return null

  const weather = await getWeather(location.latitude, location.longitude, location.timezone, signal)
  if (!weather || signal?.aborted) return null

  return { location, weather }
}
