# PRD — Projeto Clima

| Campo | Valor |
|---|---|
| Versão | 1.0 |
| Data | 25/12/2026 |
| Origem | `.docs/brain-dump.md` |
| Status | Rascunho para validação |

---

## 1. Visão geral

### 1.1 Problema
O usuário quer saber rapidamente as condições do tempo de uma cidade (temperatura, umidade, vento, chance de chuva etc.) sem navegar em portais cheios de anúncios ou de informação demais.

### 1.2 Solução
Uma aplicação web de página única (SPA) em que o usuário digita o nome de uma cidade e vê as principais informações do clima atual dessa localidade, além da temperatura das próximas horas.

### 1.3 Objetivos
- Buscar o clima com **uma única ação** do usuário (digitar e confirmar).
- Mostrar as informações essenciais de forma clara e com hierarquia visual.
- Tratar de forma previsível os casos sem resultado (cidade inexistente, API fora do ar, dados incompletos).

### 1.4 Fora de escopo (v1)
- Previsão para vários dias.
- Geolocalização automática do navegador.
- Autocomplete/sugestão de cidades e escolha entre homônimas (a busca usa `count=1`).
- Favoritos, histórico de buscas ou persistência local.
- Troca de unidades (°C/°F, km/h/mph).
- Backend próprio, autenticação ou chave de API (a Open-Meteo é pública).

---

## 2. Aspectos funcionais

### 2.1 Personas e cenário
- **Usuário final:** qualquer pessoa que queira consultar o clima de uma cidade pelo navegador, no desktop ou no celular.

### 2.2 Fluxo principal (busca)

```
[Usuário digita cidade] → [Enviar (Enter ou botão)]
        │
        ▼
  Estado: LOADING  (uma única indicação para as duas requisições)
        │
        ├─► 1. geocodeCity(nome) ──► falhou / vazio / inválido ──► Estado: SEM RESULTADO
        │
        └─► 2. getWeather(lat, lon, timezone) ──► falhou / inválido ──► Estado: SEM RESULTADO
                     │
                     ▼
             Estado: SUCESSO (sidebar + detalhes + faixa horária)
```

1. O usuário digita o nome da cidade no campo de busca.
2. Ao confirmar, a aplicação chama a função de geocodificação do módulo OpenMeteo para obter `name`, `latitude`, `longitude`, `timezone` e `country_code`.
3. Com esses dados, chama a função de clima do mesmo módulo.
4. Para o usuário é **uma busca só**, com um loading do início da primeira requisição até o fim da segunda.
5. Se qualquer etapa falhar, a aplicação mostra o estado **Sem resultado**.

### 2.3 Estados da interface

| Estado | Quando ocorre | O que exibe |
|---|---|---|
| **Inicial (Empty State)** | Primeiro acesso, antes de qualquer busca | Ilustração/ícone, título "Pesquise uma cidade" e texto de apoio ("Digite o nome de uma cidade para ver o clima agora.") |
| **Loading** | Entre o envio da busca e o fim da segunda requisição | Skeleton da sidebar e dos cards; botão com spinner e `aria-busy`. Campo e botão continuam habilitados: uma nova busca cancela a anterior (RN-06) |
| **Sucesso** | As duas requisições retornaram dados válidos | Sidebar, cards de detalhes e faixa horária |
| **Sem resultado** | Cidade não encontrada, clima não encontrado, erro de rede/HTTP ou dados obrigatórios ausentes | Ícone, título "Nenhum resultado encontrado" e texto "Verifique o nome da cidade e tente novamente." |

> Regra do brain-dump: **não existe estado de erro técnico separado**. Qualquer falha se comporta como "não achou nada".

### 2.4 Regras de negócio

| ID | Regra |
|---|---|
| RN-01 | O campo de busca é obrigatório. Texto vazio ou só com espaços não dispara requisição. |
| RN-02 | O termo é enviado sem espaços nas pontas (`trim`) e codificado com `encodeURIComponent`. |
| RN-03 | A busca de geocodificação usa `count=1` e `language=pt`; considera-se sempre o primeiro resultado. |
| RN-04 | Se `results` não existir, estiver vazio, ou faltar algum dos campos `name`, `latitude`, `longitude`, `timezone` ou `country_code`, o resultado é **Sem resultado**. |
| RN-05 | Se faltar na resposta do clima algum dos campos obrigatórios (ver 4.4), o resultado é **Sem resultado**. |
| RN-06 | Uma nova busca enviada durante outra em andamento cancela a anterior; só o resultado da busca mais recente é exibido. |
| RN-07 | As unidades exibidas vêm de `current_units` (não são fixas no código). |
| RN-08 | Data e hora são exibidas no fuso da cidade pesquisada (o `timezone` vai na requisição e a API devolve `current.time` já no horário local). |
| RN-09 | Os textos do Weather Code são exibidos **em PT-BR** (ver 4.6). Código desconhecido mostra "Condição desconhecida". |

### 2.5 Informações exibidas

**Sidebar (esquerda)**
- Temperatura atual (`temperature_2m` + unidade), em destaque.
- Nome da cidade e código do país, ex.: `São Paulo, BR`.
- Dia atual no fuso da cidade, ex.: `sexta-feira, 25/12/2026` e hora `17:45`.
- Indicador de dia/noite (`is_day`: `1` = "Dia", `0` = "Noite"), com ícone de sol/lua.
- Condição do tempo (Weather Code traduzido) com ícone correspondente.

**Área principal: cards de detalhes**
- Sensação térmica (`apparent_temperature`).
- Umidade relativa (`relative_humidity_2m`).
- Vento: velocidade (`wind_speed_10m`) + direção (`wind_direction_10m`) em graus e ponto cardeal (ex.: `165° SSE`), com seta girada conforme a direção.
- Probabilidade de precipitação (`precipitation_probability`).
- Precipitação (`precipitation`, em mm). É opcional: o card só aparece se o valor vier.

**Área principal: faixa horária**
- Temperatura hora a hora (`hourly.time` + `hourly.temperature_2m`) das **próximas 24 horas a partir da hora atual da cidade**.
- A hora atual fica destacada como "Agora".

---

## 3. Requisitos do sistema

### 3.1 Requisitos funcionais

| ID | Requisito | Prioridade |
|---|---|---|
| RF-01 | Exibir o Empty State ao carregar a aplicação. | Alta |
| RF-02 | Disponibilizar o campo de busca centralizado no topo, com envio por Enter e por botão. | Alta |
| RF-03 | Geocodificar a cidade pela função `geocodeCity` do módulo OpenMeteo. | Alta |
| RF-04 | Consultar o clima pela função `getWeather` do módulo OpenMeteo. | Alta |
| RF-05 | Exibir um único loading que cubra as duas requisições. | Alta |
| RF-06 | Exibir o estado "Sem resultado" em qualquer falha (RN-04, RN-05, erro de rede/HTTP). | Alta |
| RF-07 | Renderizar a sidebar com temperatura, cidade/país, data, dia/noite e condição. | Alta |
| RF-08 | Renderizar os cards de detalhes com valor e unidade. | Alta |
| RF-09 | Renderizar a faixa horária das próximas 24 horas. | Média |
| RF-10 | Cancelar a busca anterior ao iniciar uma nova (RN-06). | Média |
| RF-11 | Adaptar o tema visual da sidebar a dia/noite (`is_day`). | Baixa |

### 3.2 Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF-01 | **Desempenho:** primeira renderização < 1 s em conexão 4G; bundle JS + CSS de produção < 50 KB gzip. |
| RNF-02 | **Responsividade:** funcionar de 360 px (celular) a 1920 px (desktop), sem rolagem horizontal da página. |
| RNF-03 | **Acessibilidade:** WCAG 2.1 AA. Campo com `<label>`, foco visível, contraste ≥ 4.5:1, região `aria-live="polite"` para anunciar loading/resultado, ícones decorativos com `aria-hidden="true"` e textos alternativos onde o ícone carrega informação. |
| RNF-04 | **Compatibilidade:** últimas 2 versões de Chrome, Edge, Firefox e Safari. |
| RNF-05 | **Isolamento da API:** nenhum `fetch` para a Open-Meteo fora do módulo `src/services/openMeteo.ts`. |
| RNF-06 | **Tipagem:** TypeScript em modo `strict`, sem `any` implícito. |
| RNF-07 | **Timeout:** cada requisição é abortada após 10 s, o que conta como falha (Sem resultado). |
| RNF-08 | **Segurança:** dados vindos da API são inseridos no DOM via `textContent` ou atributos (nunca `innerHTML` com dado externo), para evitar XSS. |

---

## 4. Detalhes técnicos

### 4.1 Stack

| Item | Escolha |
|---|---|
| Build/dev server | Vite (template `vanilla-ts`) |
| Linguagem | TypeScript (`strict: true`) |
| UI | Vanilla DOM API, sem framework |
| Estilização | Tailwind CSS v4 via plugin `@tailwindcss/vite` |
| Ícones | SVGs locais em `src/assets/icons/` |
| HTTP | `fetch` nativo + `AbortController` |
| Testes | Vitest (arquivos `*.test.ts` ao lado do código testado) |

### 4.2 Estrutura de pastas proposta

```
clima/
├─ index.html
├─ vite.config.ts            # plugin @tailwindcss/vite
├─ tsconfig.json
├─ src/
│  ├─ main.ts                # bootstrap: monta layout, liga eventos, orquestra estados
│  ├─ style.css              # @import "tailwindcss"; @theme com tokens
│  ├─ services/
│  │  └─ openMeteo.ts        # ÚNICO ponto de acesso à API
│  ├─ types/
│  │  └─ weather.ts          # tipos de domínio e das respostas da API
│  ├─ constants/
│  │  └─ weatherCodes.ts     # mapa WMO → { label PT-BR, ícone }
│  ├─ utils/
│  │  ├─ format.ts           # data/hora, ponto cardeal, número + unidade
│  │  └─ validate.ts         # type guards / validação de campos obrigatórios
│  ├─ ui/
│  │  ├─ searchBar.ts
│  │  ├─ sidebar.ts
│  │  ├─ detailsCards.ts
│  │  ├─ hourlyStrip.ts
│  │  └─ states.ts           # empty, loading (skeleton), sem resultado
│  └─ assets/icons/          # sun, moon, cloud-sun, cloud-moon, cloud, fog,
│                            # drizzle, rain, snow, storm, wind-arrow, droplet,
│                            # thermometer, umbrella, search
└─ .docs/
   ├─ brain-dump.md
   └─ prd.md
```

### 4.3 Módulo OpenMeteo (`src/services/openMeteo.ts`)

Regras do módulo:
- É o **único** arquivo que conhece as URLs e o formato bruto da API.
- Cada função **valida os parâmetros de entrada**. Se faltar algum (string vazia, `NaN`, `undefined`), retorna `null` sem fazer requisição.
- Cada função **valida a resposta**. Se faltar algum campo obrigatório, retorna `null`.
- **Nunca lança exceção** para quem chama: erro de rede, HTTP ≠ 2xx, JSON inválido, timeout e abort viram `null`.
- Aceita um `AbortSignal` opcional para cancelamento (RN-06).

Assinaturas:

```ts
// Tipos de domínio (src/types/weather.ts)
export interface CityLocation {
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
  countryCode: string;
}

export interface WeatherUnits {
  temperature: string;          // "°C"
  apparentTemperature: string;  // "°C"
  humidity: string;             // "%"
  windSpeed: string;            // "km/h"
  windDirection: string;        // "°"
  precipitationProbability: string; // "%"
  precipitation?: string;       // "mm"
}

export interface CurrentWeather {
  time: string;                 // "2026-12-25T17:45" (hora local da cidade)
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  isDay: boolean;
  windSpeed: number;
  windDirection: number;
  precipitationProbability: number;
  precipitation?: number;
  weatherCode?: number;
}

export interface HourlyPoint {
  time: string;                 // ISO local
  temperature: number;
}

export interface WeatherData {
  current: CurrentWeather;
  units: WeatherUnits;
  hourly: HourlyPoint[];        // pode vir vazio; a faixa horária some
  hourlyUnit: string;
}

export interface CityWeather {
  location: CityLocation;
  weather: WeatherData;
}
```

```ts
// src/services/openMeteo.ts
export function geocodeCity(name: string, signal?: AbortSignal): Promise<CityLocation | null>;

export function getWeather(
  latitude: number,
  longitude: number,
  timezone: string,
  signal?: AbortSignal,
): Promise<WeatherData | null>;

/** Orquestra as duas chamadas; é a única função usada pela UI. */
export function searchCityWeather(name: string, signal?: AbortSignal): Promise<CityWeather | null>;
```

Endpoints:

```
GET https://geocoding-api.open-meteo.com/v1/search
    ?name={encodeURIComponent(nome)}&count=1&language=pt&format=json

GET https://api.open-meteo.com/v1/forecast
    ?latitude={lat}&longitude={lon}
    &hourly=temperature_2m
    &current=precipitation_probability,temperature_2m,relative_humidity_2m,
             apparent_temperature,is_day,wind_speed_10m,wind_direction_10m,
             precipitation,weather_code
    &timezone={encodeURIComponent(timezone)}
```

> Recomenda-se montar as URLs com `URL` + `URLSearchParams`, o que já garante a codificação.

### 4.4 Validação de dados

**Geocodificação**: obrigatórios em `results[0]`:

| Campo API | Campo domínio | Validação |
|---|---|---|
| `name` | `name` | string não vazia |
| `latitude` | `latitude` | número finito |
| `longitude` | `longitude` | número finito |
| `timezone` | `timezone` | string não vazia |
| `country_code` | `countryCode` | string não vazia |

**Clima**: obrigatórios em `current` **e** a unidade correspondente em `current_units`:

| Campo API | Validação |
|---|---|
| `temperature_2m` | número finito |
| `relative_humidity_2m` | número finito |
| `apparent_temperature` | número finito |
| `is_day` | `0` ou `1` |
| `wind_speed_10m` | número finito |
| `wind_direction_10m` | número finito |
| `precipitation_probability` | número finito |
| `time` | string não vazia (necessária para data e para a faixa horária) |

**Opcionais** (não invalidam a resposta; a UI usa um valor de reserva):

| Campo | Ausente → |
|---|---|
| `weather_code` | ícone genérico + "Condição indisponível" |
| `precipitation` | card de precipitação oculto |
| `hourly.*` | faixa horária oculta (também se os arrays tiverem tamanhos diferentes) |

### 4.5 Orquestração na UI (`main.ts`)

```ts
let controller: AbortController | null = null;

async function handleSearch(term: string) {
  const name = term.trim();
  if (!name) return;                 // RN-01

  controller?.abort();               // RN-06
  controller = new AbortController();
  const { signal } = controller;

  renderLoading();
  const result = await searchCityWeather(name, signal);
  if (signal.aborted) return;        // resposta de busca obsoleta

  result ? renderSuccess(result) : renderNoResults();
}
```

Timeout (RNF-07): combinar o sinal do usuário com `AbortSignal.timeout(10_000)` usando `AbortSignal.any([...])` dentro do serviço.

### 4.6 Weather Code (WMO) → PT-BR e ícone

`src/constants/weatherCodes.ts` exporta `Record<number, { label: string; icon: IconKey }>`. Em ícones com variante dia/noite, o sufixo vem de `is_day`.

| Código | Label PT-BR | Ícone |
|---|---|---|
| 0 | Céu limpo | `sun` / `moon` |
| 1 | Predominantemente limpo | `cloud-sun` / `cloud-moon` |
| 2 | Parcialmente nublado | `cloud-sun` / `cloud-moon` |
| 3 | Nublado | `cloud` |
| 45 | Neblina | `fog` |
| 48 | Neblina com geada | `fog` |
| 51 | Chuvisco leve | `drizzle` |
| 53 | Chuvisco moderado | `drizzle` |
| 55 | Chuvisco intenso | `drizzle` |
| 56 | Chuvisco congelante leve | `drizzle` |
| 57 | Chuvisco congelante intenso | `drizzle` |
| 61 | Chuva fraca | `rain` |
| 63 | Chuva moderada | `rain` |
| 65 | Chuva forte | `rain` |
| 66 | Chuva congelante fraca | `rain` |
| 67 | Chuva congelante forte | `rain` |
| 71 | Neve fraca | `snow` |
| 73 | Neve moderada | `snow` |
| 75 | Neve forte | `snow` |
| 77 | Grãos de neve | `snow` |
| 80 | Pancadas de chuva fracas | `rain` |
| 81 | Pancadas de chuva moderadas | `rain` |
| 82 | Pancadas de chuva violentas | `rain` |
| 85 | Pancadas de neve fracas | `snow` |
| 86 | Pancadas de neve fortes | `snow` |
| 95 | Trovoada | `storm` |
| 96 | Trovoada com granizo leve | `storm` |
| 97 | Trovoada forte | `storm` |
| 99 | Trovoada com granizo forte | `storm` |

### 4.7 Utilitários de formatação (`src/utils/format.ts`)

| Função | Entrada → Saída |
|---|---|
| `formatDate(isoLocal)` | `"2026-12-25T17:45"` → `"sexta-feira, 25/12/2026"` |
| `formatTime(isoLocal)` | `"2026-12-25T17:45"` → `"17:45"` |
| `formatValue(value, unit)` | `(6.5, "°C")` → `"6,5 °C"`; `(90, "%")` → `"90%"` (vírgula decimal, `Intl.NumberFormat('pt-BR')`) |
| `toCardinal(degrees)` | `165` → `"SSE"` (16 pontos: N, NNE, NE, ENE, L, ESE, SE, SSE, S, SSO, SO, OSO, O, ONO, NO, NNO) |
| `nextHours(hourly, currentTime, 24)` | Filtra a partir da hora cheia de `currentTime` e retorna até 24 pontos |

> `current.time` já vem no horário local da cidade e **sem offset**. Para não sofrer conversão para o fuso do navegador, faça o parse manual da string (ano, mês, dia, hora, minuto) em vez de usar `new Date(iso)` com `toLocaleString`. Para o dia da semana, use `new Date(Date.UTC(a, m-1, d))` com `timeZone: 'UTC'`.

> Observação: por padrão a API devolve `hourly` para 7 dias (168 pontos). O filtro `nextHours` resolve isso sem mudar a URL.

### 4.8 Critérios de aceite

| # | Cenário | Resultado esperado |
|---|---|---|
| CA-01 | Abrir a aplicação | Empty State visível; sidebar e cards não aparecem |
| CA-02 | Enviar campo vazio ou só com espaços | Nada acontece; nenhuma requisição na aba Network |
| CA-03 | Buscar "São Paulo" | Loading único → sidebar com "São Paulo, BR", temperatura, data, dia/noite e condição; cards e faixa horária preenchidos |
| CA-04 | Buscar "xyzabc123" | Loading → "Nenhum resultado encontrado" |
| CA-05 | Geocodificação ok e API de clima com erro (simular offline/500) | "Nenhum resultado encontrado" |
| CA-06 | Resposta de clima sem `relative_humidity_2m` (mock) | "Nenhum resultado encontrado" |
| CA-07 | Resposta sem `weather_code` (mock) | Sucesso, com "Condição indisponível" |
| CA-08 | Buscar "Tóquio" e, logo em seguida, "Lisboa" | Só os dados de Lisboa aparecem |
| CA-09 | Buscar cidade em outro fuso (ex.: "Tóquio") | Data/hora exibidas no horário de Tóquio, não no do navegador |
| CA-10 | `grep -r "open-meteo.com" src/` | Ocorrências só em `services/openMeteo.ts` |
| CA-11 | Viewport de 360 px | Layout empilhado, sem rolagem horizontal |
| CA-12 | Navegar só pelo teclado | Campo e botão alcançáveis e com foco visível; leitor de tela anuncia "Carregando…" e o resultado |

---

## 5. Instruções visuais (Design e UX)

### 5.1 Layout

**Desktop (≥ 1024 px)**

```
┌──────────────────────────────────────────────────────────────┐
│                 [ 🔍  Buscar cidade...      ] [Buscar]        │  ← topo, centralizado
├───────────────────┬──────────────────────────────────────────┤
│  SIDEBAR (320px)  │  ÁREA PRINCIPAL                          │
│                   │                                          │
│   ☀  Dia          │  ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│                   │  │ Sensação │ │ Umidade  │ │  Vento   │  │
│     6,5 °C        │  │  4,1 °C  │ │   90%    │ │ 8,2 km/h │  │
│                   │  └──────────┘ └──────────┘ │ ↗ 165°SSE│  │
│  🌦 Chuvisco leve │  ┌──────────┐ ┌──────────┐ └──────────┘  │
│                   │  │ Prob.    │ │ Precip.  │               │
│  São Paulo, BR    │  │ chuva 5% │ │  0 mm    │               │
│  sexta-feira,     │  └──────────┘ └──────────┘               │
│  25/12/2026       │                                          │
│  17:45            │  Próximas 24 horas                       │
│                   │  ┌────┬────┬────┬────┬────┬────┬──→      │
│                   │  │Agora│18h│19h │20h │21h │22h │         │
│                   │  │6,5° │6,5°│6,7°│6,9°│7,2°│7,6°│         │
└───────────────────┴──────────────────────────────────────────┘
```

**Tablet (640–1023 px):** sidebar vira um card de destaque no topo da área de conteúdo (largura total); cards em 2 colunas.

**Mobile (< 640 px):** tudo empilhado: busca → card de destaque (conteúdo da sidebar) → cards em 1 ou 2 colunas → faixa horária com rolagem horizontal **interna** (`overflow-x-auto`, `snap-x`). Gutter lateral de 16 px.

No **Empty State** e no **Sem resultado**, a sidebar e os cards não são renderizados: a mensagem fica centralizada na área abaixo da busca.

### 5.2 Tokens de design (Tailwind v4 `@theme` em `style.css`)

| Token | Valor sugerido | Uso |
|---|---|---|
| `--color-bg` | `#F1F5F9` (slate-100) | fundo da página |
| `--color-surface` | `#FFFFFF` | cards |
| `--color-text` | `#0F172A` (slate-900) | texto principal |
| `--color-muted` | `#475569` (slate-600) | rótulos e textos secundários |
| `--color-primary` | `#0369A1` (sky-700) | botão, foco, destaque "Agora" |
| `--color-primary-hover` | `#075985` (sky-800) | hover do botão |
| `--color-day-from` / `--color-day-to` | `#0369A1` → `#075985` | gradiente da sidebar de dia |
| `--color-night-from` / `--color-night-to` | `#1E293B` → `#312E81` | gradiente da sidebar à noite |
| `--radius-card` | `1rem` | cantos dos cards |
| `--font-sans` | `"Inter", system-ui, sans-serif` | tipografia |

> Valores revisados na T17 para contraste WCAG AA (≥ 4,5:1). Os originais (`muted` #64748B, `primary` #0284C7 e gradiente de dia #38BDF8 → #0EA5E9) davam de 2,1:1 a 4,3:1 com o texto.

Dark mode do sistema (`prefers-color-scheme: dark`) é **desejável, mas não obrigatório** na v1. Se for implementado, inverter `bg/surface/text` mantendo os gradientes da sidebar.

### 5.3 Tipografia e hierarquia

| Elemento | Estilo |
|---|---|
| Temperatura da sidebar | `text-7xl font-light` (`text-6xl` abaixo de 640 px), a informação mais forte da tela |
| Cidade, país | `text-xl font-semibold` |
| Data/hora | `text-sm text-muted` (na sidebar, branco com 90% de opacidade) |
| Valor dos cards | `text-2xl font-semibold` |
| Rótulo dos cards | `text-xs uppercase tracking-wide text-muted` + ícone 20 px |
| Faixa horária | hora `text-xs`, temperatura `text-base font-medium` |

### 5.4 Componentes

**Busca**
- Input com ícone de lupa à esquerda, placeholder "Buscar cidade…", `<label>` visualmente oculto ("Nome da cidade").
- Largura máx. 560 px, centralizado; botão "Buscar" ao lado (no mobile pode virar só ícone).
- Em loading: spinner no botão e `aria-busy="true"`. Input e botão **continuam habilitados**, para permitir uma nova busca que cancela a anterior (RN-06, CA-08).
- Mantém o texto digitado após a busca.

**Sidebar / card de destaque**
- Fundo em gradiente conforme `is_day` (dia: azul-céu; noite: azul-escuro/índigo), com texto branco.
- Ícone da condição grande (96 px) e badge "Dia"/"Noite" com ícone sol/lua.
- Transição suave de cor ao trocar entre dia e noite (`transition-colors duration-500`).

**Cards de detalhes**
- Grid responsivo (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`), `gap-4`, fundo `surface`, sombra leve (`shadow-sm`).
- Card de vento: seta SVG girada com `style="transform: rotate({deg}deg)"`. A seta aponta para onde o vento **vai** (direção + 180°); a escolha deve ser documentada no código.

**Faixa horária**
- Itens com largura fixa (~64 px), rolagem horizontal interna com scroll-snap.
- Item "Agora" com fundo `primary` e texto branco.

**Estados**
- *Empty State:* ícone grande de nuvem/lupa (`text-muted`), título "Pesquise uma cidade" e subtítulo de orientação.
- *Loading:* skeletons (`animate-pulse`, blocos `bg-slate-200`) no formato da sidebar e dos cards, para evitar salto de layout.
- *Sem resultado:* ícone de nuvem com interrogação, título "Nenhum resultado encontrado" e subtítulo "Verifique o nome da cidade e tente novamente."

### 5.5 Ícones
- SVGs locais, traço uniforme (stroke 1.5–2 px), `viewBox="0 0 24 24"`, cor via `currentColor` para herdar a cor do texto.
- Importar como string (`import sun from './assets/icons/sun.svg?raw'`). São assets próprios do projeto, então podem ir via `innerHTML` sem violar a RNF-08.
- Conjunto mínimo: `sun`, `moon`, `cloud-sun`, `cloud-moon`, `cloud`, `fog`, `drizzle`, `rain`, `snow`, `storm`, `thermometer`, `droplet`, `wind`, `arrow`, `umbrella`, `search`, `unknown`.

### 5.6 Microinterações
- Resultado aparece com fade-in curto (150–200 ms).
- Respeitar `prefers-reduced-motion`: desativar animações e o pulse dos skeletons (`motion-reduce:animate-none`).

---

## 6. Pontos em aberto / decisões registradas

| # | Tema | Decisão | Status |
|---|---|---|---|
| 1 | Idioma do Weather Code | Traduzido para PT-BR | ✅ Decidido |
| 2 | Temperatura horária | Faixa horária simples, próximas 24 h | ✅ Decidido |
| 3 | Estilização | Tailwind CSS v4 | ✅ Decidido |
| 4 | Ícones | SVGs locais | ✅ Decidido |
| 5 | `weather_code` não está na lista de obrigatórios do brain-dump, mas aparece na sidebar | Tratado como **opcional** com reserva "Condição indisponível" | ✅ Decidido |
| 6 | Erro de rede/timeout | Mesmo comportamento de "Sem resultado" (sem tela de erro técnico) | ✅ Decidido |
| 7 | Testes automatizados | Vitest para a lógica (`openMeteo.ts`, `validate.ts`, `format.ts`, `weatherCodes.ts`), com `fetch` mockado; a UI é verificada no navegador | ✅ Decidido |
| 8 | Controles durante o loading (conflito entre PRD 2.3 e RN-06) | Campo e botão continuam habilitados; nova busca cancela a anterior | ✅ Decidido |
