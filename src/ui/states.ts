// Estados da interface sem dados (PRD 2.3, 5.4 — Estados).

import { el } from './dom'
import { createIcon, type AnyIconKey } from './icons'

function messageState(icon: AnyIconKey, title: string, text: string): HTMLElement {
  return el(
    'section',
    'mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center sm:py-24',
    createIcon(icon, 'size-16 text-muted'),
    el('h2', 'text-xl font-semibold text-text', title),
    el('p', 'text-muted', text),
  )
}

export function renderEmptyState(): HTMLElement {
  return messageState(
    'search',
    'Pesquise uma cidade',
    'Digite o nome de uma cidade para ver o clima agora.',
  )
}

export function renderNoResults(): HTMLElement {
  return messageState(
    'unknown',
    'Nenhum resultado encontrado',
    'Verifique o nome da cidade e tente novamente.',
  )
}

const skeleton = (className: string): HTMLElement =>
  el('div', `animate-pulse rounded-card bg-slate-200 motion-reduce:animate-none ${className}`)

/** Skeleton com o mesmo formato do layout de sucesso, para evitar salto de layout. */
export function renderLoading(): HTMLElement {
  const cards = el(
    'div',
    'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3',
    ...Array.from({ length: 5 }, () => skeleton('h-28')),
  )
  const wrapper = el(
    'div',
    'grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]',
    skeleton('h-[25rem]'), // mesma altura aproximada da sidebar real (~400 px)
    el('div', 'flex min-w-0 flex-col gap-6', cards, skeleton('h-28')),
  )
  wrapper.setAttribute('aria-hidden', 'true')
  return wrapper
}
