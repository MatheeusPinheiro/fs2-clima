// Barra de busca (PRD 5.4 — Busca; RF-02; RN-01).
// Decisão 8 do PRD: durante o loading os controles continuam habilitados,
// para que uma nova busca possa cancelar a anterior (RN-06).

import { el } from './dom'
import { createIcon } from './icons'

export interface SearchBar {
  element: HTMLFormElement
  /** Registra o callback chamado com o termo já sem espaços nas pontas (nunca vazio). */
  onSubmit(callback: (term: string) => void): void
  setLoading(loading: boolean): void
}

const INPUT_ID = 'city-search'

export function createSearchBar(): SearchBar {
  const label = el('label', 'sr-only', 'Nome da cidade')
  label.htmlFor = INPUT_ID

  const input = el('input', [
    'h-12 w-full rounded-xl border border-slate-200 bg-surface pl-11 pr-4 text-base text-text shadow-sm',
    'placeholder:text-muted',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
  ].join(' '))
  input.id = INPUT_ID
  input.type = 'search'
  input.name = 'city'
  input.placeholder = 'Buscar cidade…'
  input.autocomplete = 'off'
  input.enterKeyHint = 'search'

  const inputWrapper = el(
    'div',
    'relative flex-1 min-w-0',
    createIcon('search', 'pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted'),
    input,
  )

  const spinner = el(
    'span',
    'hidden size-4 shrink-0 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none',
  )
  spinner.setAttribute('aria-hidden', 'true')

  // No mobile (< 640 px) o botão mostra só a lupa; o texto "Buscar" continua
  // disponível para leitores de tela via sr-only (PRD 5.1 — Mobile).
  const buttonIcon = createIcon('search', 'size-5 sm:hidden')
  const button = el(
    'button',
    [
      'inline-flex h-12 min-w-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-3 font-semibold text-white shadow-sm sm:px-5',
      'transition-colors hover:bg-primary-hover motion-reduce:transition-none',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    ].join(' '),
    spinner,
    buttonIcon,
    el('span', 'sr-only sm:not-sr-only', 'Buscar'),
  )
  button.type = 'submit'

  const form = el('form', 'mx-auto flex w-full max-w-[560px] gap-2', label, inputWrapper, button)
  form.setAttribute('role', 'search')
  form.noValidate = true

  let submitCallback: ((term: string) => void) | null = null

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const term = input.value.trim()
    if (!term) return // RN-01
    submitCallback?.(term)
  })

  return {
    element: form,
    onSubmit(callback) {
      submitCallback = callback
    },
    setLoading(loading) {
      spinner.classList.toggle('hidden', !loading)
      buttonIcon.classList.toggle('hidden', loading) // no mobile, o spinner ocupa o lugar da lupa
      button.setAttribute('aria-busy', String(loading))
    },
  }
}
