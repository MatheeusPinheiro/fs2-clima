// ---------------------------------------------------------------------------
// Tipos de domínio (PRD 4.3)
// ---------------------------------------------------------------------------

export interface CityLocation {
  name: string
  latitude: number
  longitude: number
  timezone: string
  countryCode: string
}

export interface WeatherUnits {
  temperature: string // "°C"
  apparentTemperature: string // "°C"
  humidity: string // "%"
  windSpeed: string // "km/h"
  windDirection: string // "°"
  precipitationProbability: string // "%"
  precipitation?: string // "mm"
}

export interface CurrentWeather {
  time: string // "2026-12-25T17:45" (hora local da cidade)
  temperature: number
  apparentTemperature: number
  humidity: number
  isDay: boolean
  windSpeed: number
  windDirection: number
  precipitationProbability: number
  precipitation?: number
  weatherCode?: number
}

export interface HourlyPoint {
  time: string // ISO local
  temperature: number
}

export interface WeatherData {
  current: CurrentWeather
  units: WeatherUnits
  hourly: HourlyPoint[] // pode vir vazio; a faixa horária some
  hourlyUnit: string
}

export interface CityWeather {
  location: CityLocation
  weather: WeatherData
}

// ---------------------------------------------------------------------------
// Respostas brutas da API Open-Meteo.
// Todos os campos são opcionais: a API não é confiável e tudo é validado
// em src/utils/validate.ts antes de virar tipo de domínio.
// ---------------------------------------------------------------------------

export interface GeocodingResult {
  id?: number
  name?: string
  latitude?: number
  longitude?: number
  elevation?: number
  feature_code?: string
  country_code?: string
  timezone?: string
  population?: number
  postcodes?: string[]
  country_id?: number
  country?: string
  admin1?: string
  admin2?: string
  admin3?: string
  admin4?: string
}

export interface GeocodingResponse {
  results?: GeocodingResult[]
  generationtime_ms?: number
}

export interface ForecastCurrentUnits {
  time?: string
  interval?: string
  temperature_2m?: string
  precipitation_probability?: string
  relative_humidity_2m?: string
  apparent_temperature?: string
  is_day?: string
  wind_speed_10m?: string
  wind_direction_10m?: string
  precipitation?: string
  weather_code?: string
}

export interface ForecastCurrent {
  time?: string
  interval?: number
  temperature_2m?: number
  precipitation_probability?: number
  relative_humidity_2m?: number
  apparent_temperature?: number
  is_day?: number
  wind_speed_10m?: number
  wind_direction_10m?: number
  precipitation?: number
  weather_code?: number
}

export interface ForecastHourlyUnits {
  time?: string
  temperature_2m?: string
}

export interface ForecastHourly {
  time?: string[]
  temperature_2m?: number[]
}

export interface ForecastResponse {
  latitude?: number
  longitude?: number
  generationtime_ms?: number
  utc_offset_seconds?: number
  timezone?: string
  timezone_abbreviation?: string
  elevation?: number
  current_units?: ForecastCurrentUnits
  current?: ForecastCurrent
  hourly_units?: ForecastHourlyUnits
  hourly?: ForecastHourly
}
