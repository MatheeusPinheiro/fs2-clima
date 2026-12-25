import './style.css'
import { getWeatherInfo } from './constants/weatherCodes'
import { searchCityWeather } from './services/openMeteo'
import { formatValue } from './utils/format'
import type { CityWeather } from './types/weather'
import { createDetailsCards } from './ui/detailsCards'
import { el } from './ui/dom'
import { createHourlyStrip } from './ui/hourlyStrip'
import { createSearchBar } from './ui/searchBar'
import { createSidebar } from './ui/sidebar'
import { renderEmptyState, renderLoading, renderNoResults } from './ui/states'

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('#app não encontrado')

const searchBar = createSearchBar()

/** Região só para leitores de tela: anuncia "Carregando…" e o resultado (RNF-03). */
const status = el('p', 'sr-only')
status.setAttribute('role', 'status')
status.setAttribute('aria-live', 'polite')

const content = el('div', 'mx-auto w-full max-w-6xl')

app.replaceChildren(
  el(
    'div',
    'flex min-h-dvh flex-col',
    el('header', 'px-4 pb-4 pt-6 sm:pt-10', el('h1', 'sr-only', 'Clima'), searchBar.element),
    el('main', 'flex-1 px-4 pb-10 pt-2', content, status),
  ),
)

/** Fade-in curto ao exibir resultado (PRD 5.6), desligado com "reduzir movimento". */
const FADE_IN = ['animate-fade-in', 'motion-reduce:animate-none']

function show(node: HTMLElement, announcement: string, { fade = false } = {}): void {
  if (fade) node.classList.add(...FADE_IN)
  content.replaceChildren(node)
  status.textContent = announcement
}

/** Layout de sucesso: sidebar à esquerda (320 px) + área principal (PRD 5.1). */
function renderSuccess(data: CityWeather): HTMLElement {
  const mainArea = el(
    'div',
    'flex min-w-0 flex-col gap-6',
    createDetailsCards(data.weather),
    createHourlyStrip(data.weather),
  )
  return el(
    'div',
    'grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]',
    createSidebar(data),
    mainArea,
  )
}

/** Frase curta para o leitor de tela, ex.: "Clima em São Paulo, BR: 26,6 °C, Chuvisco leve." */
function describeResult({ location, weather }: CityWeather): string {
  const { current, units } = weather
  const condition = getWeatherInfo(current.weatherCode, current.isDay)
  const temperature = formatValue(current.temperature, units.temperature)
  return `Clima em ${location.name}, ${location.countryCode}: ${temperature}, ${condition.label}.`
}

// Orquestração da busca (PRD 4.5).
let controller: AbortController | null = null

async function handleSearch(term: string): Promise<void> {
  const name = term.trim()
  if (!name) return // RN-01

  controller?.abort() // RN-06: cancela a busca anterior
  const current = new AbortController()
  controller = current

  searchBar.setLoading(true)
  show(renderLoading(), 'Carregando…')

  const result = await searchCityWeather(name, current.signal)
  if (current.signal.aborted) return // resposta de uma busca obsoleta

  searchBar.setLoading(false)
  if (result) {
    show(renderSuccess(result), describeResult(result), { fade: true })
  } else {
    show(renderNoResults(), 'Nenhum resultado encontrado.', { fade: true })
  }
}

show(renderEmptyState(), '')
searchBar.onSubmit((term) => void handleSearch(term))
