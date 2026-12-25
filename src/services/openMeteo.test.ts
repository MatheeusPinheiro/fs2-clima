import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import forecastFixture from './__fixtures__/forecast.json'
import geocodingFixture from './__fixtures__/geocoding.json'
import { geocodeCity, getWeather, REQUEST_TIMEOUT_MS, searchCityWeather } from './openMeteo'

type Handler = (url: URL, init?: RequestInit) => Response | Promise<Response>

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

let fetchMock: ReturnType<typeof vi.fn<(input: URL, init?: RequestInit) => Promise<Response>>>

/** Instala um fetch falso que respeita o AbortSignal, como o fetch real. */
function mockFetch(handler: Handler): void {
  fetchMock = vi.fn(async (input: URL, init?: RequestInit) => {
    if (init?.signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    return handler(new URL(input), init)
  })
  vi.stubGlobal('fetch', fetchMock)
}

/** Fetch que responde conforme o host: geocoding ou forecast. */
function mockApi(geocoding: () => Response | Promise<Response>, forecast: () => Response | Promise<Response>) {
  mockFetch((url) => (url.hostname.startsWith('geocoding') ? geocoding() : forecast()))
}

const calledUrls = (): URL[] => fetchMock.mock.calls.map(([input]) => new URL(input))
const forecastCalls = (): URL[] => calledUrls().filter((u) => u.hostname === 'api.open-meteo.com')

beforeEach(() => {
  mockApi(
    () => json(geocodingFixture),
    () => json(forecastFixture),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// ---------------------------------------------------------------------------
// T08 — geocodeCity
// ---------------------------------------------------------------------------

describe('geocodeCity', () => {
  it('monta a URL com o termo sem espaços nas pontas e os parâmetros do PRD', async () => {
    await geocodeCity(' São Paulo ')
    expect(fetchMock).toHaveBeenCalledOnce()

    const [url] = calledUrls()
    expect(url.origin + url.pathname).toBe('https://geocoding-api.open-meteo.com/v1/search')
    expect(url.search).toMatch(/name=S%C3%A3o(\+|%20)Paulo(&|$)/)
    expect(url.searchParams.get('name')).toBe('São Paulo')
    expect(url.searchParams.get('count')).toBe('1')
    expect(url.searchParams.get('language')).toBe('pt')
    expect(url.searchParams.get('format')).toBe('json')
  })

  it('retorna CityLocation com o fixture válido', async () => {
    expect(await geocodeCity('Berlin')).toEqual({
      name: 'Berlin',
      latitude: 52.52437,
      longitude: 13.41053,
      timezone: 'Europe/Berlin',
      countryCode: 'DE',
    })
  })

  it.each(['', '   '])('nome %j → null sem chamar fetch', async (name) => {
    expect(await geocodeCity(name)).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('cidade não encontrada (sem results) → null', async () => {
    mockApi(
      () => json({ generationtime_ms: 0.1 }),
      () => json(forecastFixture),
    )
    expect(await geocodeCity('xyzabc123')).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// T08 — getWeather
// ---------------------------------------------------------------------------

describe('getWeather', () => {
  it('monta a URL com hourly, os 9 campos de current e o timezone codificado', async () => {
    await getWeather(-23.5475, -46.63611, 'America/Sao_Paulo')
    const [url] = calledUrls()

    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast')
    expect(url.searchParams.get('latitude')).toBe('-23.5475')
    expect(url.searchParams.get('longitude')).toBe('-46.63611')
    expect(url.searchParams.get('hourly')).toBe('temperature_2m')
    expect(url.searchParams.get('current')?.split(',').sort()).toEqual(
      [
        'precipitation_probability',
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'is_day',
        'wind_speed_10m',
        'wind_direction_10m',
        'precipitation',
        'weather_code',
      ].sort(),
    )
    expect(url.searchParams.get('timezone')).toBe('America/Sao_Paulo')
    expect(url.search).toContain('timezone=America%2FSao_Paulo')
  })

  it('retorna WeatherData com o fixture válido', async () => {
    const result = await getWeather(52.52, 13.41, 'Europe/Berlin')
    expect(result?.current.temperature).toBe(6.5)
    expect(result?.units.windSpeed).toBe('km/h')
    expect(result?.hourly).toHaveLength(24)
  })

  it.each([
    ['latitude NaN', Number.NaN, 0, 'UTC'],
    ['longitude Infinity', 0, Number.POSITIVE_INFINITY, 'UTC'],
    ['timezone vazio', 0, 0, ''],
    ['timezone só espaços', 0, 0, '   '],
  ])('%s → null sem chamar fetch', async (_, lat, lon, tz) => {
    expect(await getWeather(lat, lon, tz)).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('resposta sem campo obrigatório → null', async () => {
    const raw = structuredClone(forecastFixture) as { current: Record<string, unknown> }
    delete raw.current.temperature_2m
    mockApi(
      () => json(geocodingFixture),
      () => json(raw),
    )
    expect(await getWeather(0, 0, 'UTC')).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// T08 — falhas de rede, HTTP, JSON, abort e timeout
// ---------------------------------------------------------------------------

describe('falhas viram null, sem exceção', () => {
  const calls = [
    ['geocodeCity', () => geocodeCity('Berlin')],
    ['getWeather', () => getWeather(52.52, 13.41, 'Europe/Berlin')],
  ] as const

  it.each(calls)('%s: fetch rejeitado (rede) → null', async (_, call) => {
    mockFetch(() => Promise.reject(new TypeError('Failed to fetch')))
    await expect(call()).resolves.toBeNull()
  })

  it.each(calls)('%s: HTTP 500 → null', async (_, call) => {
    mockFetch(() => json({ error: true, reason: 'boom' }, 500))
    await expect(call()).resolves.toBeNull()
  })

  it.each(calls)('%s: JSON inválido → null', async (_, call) => {
    mockFetch(() => new Response('<html>não é json</html>', { status: 200 }))
    await expect(call()).resolves.toBeNull()
  })

  it('signal já abortado → null sem chamar fetch', async () => {
    const controller = new AbortController()
    controller.abort()
    expect(await geocodeCity('Berlin', controller.signal)).toBeNull()
    expect(await getWeather(52.52, 13.41, 'Europe/Berlin', controller.signal)).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it(`aplica timeout de ${REQUEST_TIMEOUT_MS} ms e trata o estouro como null`, async () => {
    const timeoutSpy = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort())
    expect(await geocodeCity('Berlin')).toBeNull()
    expect(timeoutSpy).toHaveBeenCalledWith(10_000)
  })

  it('repassa ao fetch um signal que aborta quando o signal do chamador aborta', async () => {
    const controller = new AbortController()
    let received: AbortSignal | undefined
    mockFetch((_, init) => {
      received = init?.signal ?? undefined
      return json(geocodingFixture)
    })
    await geocodeCity('Berlin', controller.signal)
    expect(received?.aborted).toBe(false)
    controller.abort()
    expect(received?.aborted).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// T09 — searchCityWeather
// ---------------------------------------------------------------------------

describe('searchCityWeather', () => {
  it('duas respostas válidas → CityWeather completo', async () => {
    const result = await searchCityWeather('Berlin')
    expect(result?.location.name).toBe('Berlin')
    expect(result?.location.countryCode).toBe('DE')
    expect(result?.weather.current.humidity).toBe(90)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('usa latitude, longitude e timezone da geocodificação na chamada de clima', async () => {
    await searchCityWeather('Berlin')
    const [url] = forecastCalls()
    expect(url.searchParams.get('latitude')).toBe('52.52437')
    expect(url.searchParams.get('longitude')).toBe('13.41053')
    expect(url.searchParams.get('timezone')).toBe('Europe/Berlin')
  })

  it('geocodificação sem resultado → null e o clima NÃO é consultado', async () => {
    mockApi(
      () => json({ results: [] }),
      () => json(forecastFixture),
    )
    expect(await searchCityWeather('xyzabc123')).toBeNull()
    expect(forecastCalls()).toHaveLength(0)
  })

  it('geocodificação ok + clima com erro → null (CA-05)', async () => {
    mockApi(
      () => json(geocodingFixture),
      () => json({ error: true }, 500),
    )
    expect(await searchCityWeather('Berlin')).toBeNull()
  })

  it('clima sem relative_humidity_2m → null (CA-06)', async () => {
    const raw = structuredClone(forecastFixture) as { current: Record<string, unknown> }
    delete raw.current.relative_humidity_2m
    mockApi(
      () => json(geocodingFixture),
      () => json(raw),
    )
    expect(await searchCityWeather('Berlin')).toBeNull()
  })

  it('abortar entre a 1ª e a 2ª chamada → null e o clima NÃO é consultado', async () => {
    const controller = new AbortController()
    mockApi(
      () => {
        controller.abort() // o usuário dispara outra busca enquanto a 1ª responde
        return json(geocodingFixture)
      },
      () => json(forecastFixture),
    )
    expect(await searchCityWeather('Berlin', controller.signal)).toBeNull()
    expect(forecastCalls()).toHaveLength(0)
  })

  it('abortar durante a chamada de clima → null', async () => {
    const controller = new AbortController()
    mockApi(
      () => json(geocodingFixture),
      () => {
        controller.abort()
        return json(forecastFixture)
      },
    )
    expect(await searchCityWeather('Berlin', controller.signal)).toBeNull()
  })

  it('nome vazio → null sem nenhuma requisição', async () => {
    expect(await searchCityWeather('   ')).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
