# Tasks — Projeto Clima

Plano de implementação do [PRD](./prd.md), dividido em tarefas pequenas e sequenciais.
As especificações (tipos, regras, textos, tokens, layout) ficam **no PRD**. Aqui só aparecem o escopo, as referências e o critério de aprovação de cada tarefa.

---

## Como usar este arquivo (instruções para o agente)

1. **Faça uma tarefa por vez, na ordem.** Pegue a primeira tarefa com `[ ]`. Não adiante trabalho de tarefas futuras.
2. **Antes de codar, leia as seções do PRD citadas em "Ref.".** Em caso de conflito, o PRD vale mais que este arquivo.
3. **Ao terminar, rode todos os critérios de aprovação da tarefa e a DoD global (abaixo).** Se algum falhar, a tarefa não está pronta.
4. **Marque a tarefa como `[x]`** só depois que todos os critérios passarem. Se algo ficou diferente do PRD, registre em uma linha `> Nota:` logo abaixo da tarefa.
5. **Em dúvida técnica sem resposta no PRD, pare e pergunte ao usuário.** Não invente requisito nem altere o PRD por conta própria.
6. Critérios marcados com 🖐️ exigem conferência no navegador (`npm run dev`). Se o agente não tiver navegador, ele descreve o que conferir e o usuário valida.

### Definição de pronto (DoD) global, válida para toda tarefa
- `npm run build` termina sem erros (inclui `tsc` em modo `strict`).
- `npm test` passa (a partir da T03).
- Nenhum `fetch` ou URL `open-meteo.com` fora de `src/services/openMeteo.ts` (RNF-05).
- Nenhum `innerHTML` com dado vindo da API (RNF-08). `innerHTML` só é permitido para SVGs locais e templates estáticos.
- Textos da interface em PT-BR; números com vírgula decimal; datas DD/MM/AAAA.

---

## Fase 0 — Setup

### [X] T01 — Limpar o template e ajustar o TypeScript
**Ref.:** PRD 4.1, 4.2, RNF-06
**Escopo:**
- Remover o código de exemplo do Vite: `src/counter.ts`, `src/assets/hero.png`, `src/assets/typescript.svg`, `src/assets/vite.svg`, `public/icons.svg` e o conteúdo atual de `src/main.ts` e `src/style.css`.
- `tsconfig.json`: adicionar `"strict": true`.
- `index.html`: `lang="pt-BR"` e `<title>Clima</title>`.
- `main.ts` mínimo: importa `style.css` e escreve "Clima" dentro de `#app` via `textContent`.
- Criar as pastas vazias da estrutura do PRD 4.2 (`services`, `types`, `constants`, `utils`, `ui`, `assets/icons`), cada uma com um `.gitkeep`.

**Critério de aprovação:**
- [X] `npm run build` passa.
- [X] `tsconfig.json` contém `"strict": true`.
- [X] `grep -r "counter\|hero\|viteLogo" src index.html` não retorna nada.
- [X] 🖐️ `npm run dev` mostra a palavra "Clima" numa página sem o visual do template.

> Nota: critério 🖐️ não conferido em navegador. Verificação automática: o build gera o JS com `textContent = 'Clima'` e não sobrou nenhum arquivo do template. Na Fase 4, os screenshots do Chrome headless confirmaram que não sobrou nada do template. O texto provisório "Clima" foi substituído na T11.

---

### [X] T02 — Instalar e configurar o Tailwind CSS v4
**Ref.:** PRD 4.1, 5.2
**Escopo:**
- Instalar `tailwindcss` e `@tailwindcss/vite`; registrar o plugin em `vite.config.ts`.
- `src/style.css`: `@import "tailwindcss";` e bloco `@theme` com **todos** os tokens da tabela do PRD 5.2.
- Aplicar `bg-bg text-text font-sans` no `body` (via `@layer base` ou classe no `index.html`).

**Critério de aprovação:**
- [X] `npm run build` passa e o CSS gerado em `dist/assets/*.css` contém `--color-primary`.
- [X] Todos os 9 tokens do PRD 5.2 estão declarados no `@theme`.
- [X] 🖐️ Fundo da página em `#F1F5F9`; um elemento de teste com `class="text-primary"` aparece em `#0284C7` (remova o elemento de teste depois).

> Nota: critério 🖐️ não conferido em navegador. Verificação automática: o CSS gerado tem `body{background-color:var(--color-bg)…}` e, com um elemento de teste temporário, `.text-primary{color:var(--color-primary)}`. O `@theme` foi declarado como `static` para emitir os 11 tokens mesmo sem uso. Adicionei `@source not "../.docs"` porque o Tailwind estava gerando classes citadas nos .md (o CSS caiu de 11,4 KB para 6,3 KB). Na Fase 4, os screenshots confirmaram o fundo #F1F5F9. `primary` agora é #0369A1 (T17).

---

### [X] T03 — Configurar o Vitest
**Ref.:** PRD 4.1, seção 6 (item 7)
**Escopo:**
- Instalar `vitest` como devDependency.
- `package.json`: scripts `"test": "vitest run"` e `"test:watch": "vitest"`.
- Configurar `test.environment: 'node'` (em `vite.config.ts` ou `vitest.config.ts`).
- Criar `src/utils/smoke.test.ts` com um teste trivial (`expect(1 + 1).toBe(2)`). Ele será removido na T06.

**Critério de aprovação:**
- [X] `npm test` executa e reporta 1 teste aprovado.
- [X] `npm run build` continua passando, e os arquivos `*.test.ts` não entram no bundle de `dist/`.

> Nota: Vitest 4.1 configurado em `vitest.config.ts` separado, com `include: src/**/*.test.ts`.

---

## Fase 1 — Domínio (tipos, constantes, utilitários)

### [X] T04 — Tipos de domínio e fixtures da API
**Ref.:** PRD 4.3 (interfaces), brain-dump (exemplos de resposta)
**Escopo:**
- `src/types/weather.ts`: interfaces de domínio **exatamente** como no PRD 4.3 (`CityLocation`, `WeatherUnits`, `CurrentWeather`, `HourlyPoint`, `WeatherData`, `CityWeather`).
- No mesmo arquivo, tipos das respostas **brutas** da API (`GeocodingResponse`, `ForecastResponse`), com todos os campos opcionais, porque a API não é confiável.
- `src/services/__fixtures__/`: `geocoding.json` e `forecast.json`, copiados dos exemplos do brain-dump, para uso nos testes.

**Critério de aprovação:**
- [X] `npm run build` passa.
- [X] Os nomes e tipos das interfaces de domínio batem 1:1 com o PRD 4.3.
- [X] Os dois fixtures existem e são JSON válido.

---

### [X] T05 — Mapa de Weather Code (WMO)
**Ref.:** PRD 4.6, RN-09, 4.4 (opcionais)
**Escopo:**
- `src/constants/weatherCodes.ts`: tipo `IconKey`, mapa dos 29 códigos com label PT-BR e ícone, conforme a tabela do PRD 4.6.
- Função `getWeatherInfo(code: number | undefined, isDay: boolean): { label: string; icon: IconKey }`:
  - código conhecido → label do mapa + ícone (com variante dia/noite para 0, 1 e 2);
  - código desconhecido → `"Condição desconhecida"` + ícone `unknown`;
  - `undefined` → `"Condição indisponível"` + ícone `unknown`.
- `weatherCodes.test.ts`.

**Critério de aprovação:**
- [X] Teste: todos os 29 códigos do PRD 4.6 retornam o label PT-BR exato.
- [X] Teste: `getWeatherInfo(0, true).icon === 'sun'` e `getWeatherInfo(0, false).icon === 'moon'`; `1`/`2` retornam `cloud-sun`/`cloud-moon`.
- [X] Teste: `getWeatherInfo(42, true)` → "Condição desconhecida"; `getWeatherInfo(undefined, true)` → "Condição indisponível".
- [X] `npm test` passa.

---

### [X] T06 — Utilitários de formatação
**Ref.:** PRD 4.7, RN-08
**Escopo:**
- `src/utils/format.ts`: `formatDate`, `formatTime`, `formatValue`, `toCardinal`, `nextHours`, com assinaturas e saídas do PRD 4.7.
- Parse manual da string ISO local (sem converter para o fuso do navegador), como recomendado na nota do PRD 4.7.
- `format.test.ts`. Remover `smoke.test.ts`.

**Critério de aprovação:**
- [X] Teste: `formatDate("2026-12-25T17:45") === "sexta-feira, 25/12/2026"`.
- [X] Teste: `formatTime("2026-12-25T17:45") === "17:45"`.
- [X] Teste: `formatValue(6.5, "°C") === "6,5 °C"` e `formatValue(90, "%") === "90%"`.
- [X] Teste: `toCardinal` → `0`/`360` = "N", `90` = "L", `165` = "SSE", `270` = "O", `337.5` = "NNO".
- [X] Teste: `nextHours` com 168 pontos e `currentTime = "2026-12-25T17:45"` retorna 24 pontos, o primeiro com `time = "2026-12-25T17:00"`; perto do fim da série, retorna menos de 24 sem quebrar.
- [X] Teste de fuso: os resultados são iguais rodando com `TZ=Asia/Tokyo` e `TZ=America/Sao_Paulo` (ex.: `TZ=Asia/Tokyo npx vitest run src/utils`).
- [X] `npm test` passa.

> Nota: o critério de fuso roda dentro do `npm test` (`vi.stubEnv('TZ', …)` para Asia/Tokyo, America/Sao_Paulo e UTC, conferindo o offset aplicado). Prefixar `TZ=...` no Git Bash do Windows não chega ao Node. `formatValue` cola `%` e `°` ao número e põe espaço nas demais unidades.

---

### [X] T07 — Validação e conversão das respostas da API
**Ref.:** PRD 4.4, RN-04, RN-05, RN-07
**Escopo:**
- `src/utils/validate.ts`:
  - `parseGeocoding(raw: unknown): CityLocation | null`
  - `parseForecast(raw: unknown): WeatherData | null`
- Regras de obrigatório/opcional exatamente como no PRD 4.4 (inclusive: a unidade de cada campo obrigatório deve existir em `current_units`; `hourly` com arrays de tamanhos diferentes vira `[]`).
- `validate.test.ts` usando os fixtures da T04.

**Critério de aprovação:**
- [X] Teste: os fixtures válidos geram objetos de domínio com os valores esperados (ex.: `countryCode === "DE"`, `isDay === false`, `hourly.length === 24`).
- [X] Teste: `parseGeocoding` retorna `null` para `{}`, `{ results: [] }` e para cada um dos 5 campos obrigatórios removido (um caso por campo).
- [X] Teste: `parseForecast` retorna `null` para cada um dos 8 campos obrigatórios do PRD 4.4 removido (um caso por campo), para `is_day = 2` e para uma unidade obrigatória ausente.
- [X] Teste: sem `weather_code` → objeto válido com `weatherCode` `undefined`; sem `precipitation` → válido; sem `hourly` → válido com `hourly: []`.
- [X] Teste: `null`, `"texto"` e `123` como entrada retornam `null` sem lançar exceção.
- [X] `npm test` passa.

---

## Fase 2 — Serviço OpenMeteo

### [X] T08 — `geocodeCity` e `getWeather`
**Ref.:** PRD 4.3 (regras do módulo e endpoints), RN-02, RN-03, RNF-05, RNF-07
**Escopo:**
- `src/services/openMeteo.ts` com as duas funções.
- URLs montadas com `URL` + `URLSearchParams`, com os parâmetros exatos do PRD 4.3.
- Validação de entrada: string vazia/só espaços, `NaN` ou timezone vazio → `null` **sem chamar `fetch`**.
- Timeout de 10 s combinado ao `signal` recebido (`AbortSignal.any` + `AbortSignal.timeout`).
- Qualquer falha (rede, HTTP ≠ 2xx, JSON inválido, abort, timeout) → `null`, sem lançar exceção.
- Conversão via `parseGeocoding` / `parseForecast` (T07).
- `openMeteo.test.ts` com `fetch` mockado (`vi.stubGlobal('fetch', …)`).

**Critério de aprovação:**
- [X] Teste: `geocodeCity(" São Paulo ")` chama `fetch` com `name=S%C3%A3o+Paulo` ou `name=S%C3%A3o%20Paulo`, além de `count=1`, `language=pt` e `format=json`.
- [X] Teste: a URL de `getWeather` contém `hourly=temperature_2m`, todos os 9 campos de `current` do PRD 4.3 e o `timezone` codificado.
- [X] Teste: `geocodeCity("")`, `geocodeCity("   ")`, `getWeather(NaN, 0, "UTC")` e `getWeather(0, 0, "")` retornam `null` e `fetch` **não** é chamado.
- [X] Teste: `fetch` rejeitado, resposta 500 e JSON inválido retornam `null` (sem exceção).
- [X] Teste: com um `signal` já abortado, a função retorna `null`.
- [X] Teste: com fixtures válidos, as funções retornam os objetos de domínio.
- [X] `grep -rn "open-meteo.com" src --include=*.ts | grep -v "services/openMeteo"` não retorna nada (fora testes/fixtures).
- [X] `npm test` passa.

> Nota: o timeout é testado com `AbortSignal.timeout` simulado (confere a chamada com 10.000 ms e o retorno `null`). Também há teste de que o abort do chamador chega ao `fetch` via `AbortSignal.any`.

---

### [X] T09 — `searchCityWeather` (orquestração)
**Ref.:** PRD 2.2, 4.3, RN-06
**Escopo:**
- Implementar `searchCityWeather(name, signal?)`: chama `geocodeCity` e, se der certo, `getWeather` com os dados retornados; devolve `CityWeather | null`.
- Repassar o `signal` às duas chamadas.
- Testes no `openMeteo.test.ts`.

**Critério de aprovação:**
- [X] Teste: as duas respostas válidas → `CityWeather` com `location` e `weather` preenchidos.
- [X] Teste: geocodificação sem resultado → `null`, e o endpoint de clima **não** é chamado.
- [X] Teste: geocodificação ok + clima com erro → `null` (CA-05).
- [X] Teste: clima sem `relative_humidity_2m` → `null` (CA-06).
- [X] Teste: abortar o `signal` entre a 1ª e a 2ª chamada → `null`.
- [X] `npm test` passa.

> Nota: além dos critérios, há testes de que o clima usa latitude, longitude e timezone vindos da geocodificação, de abort durante a 2ª chamada e de nome vazio sem nenhuma requisição.

---

## Fase 3 — Interface

> A partir daqui, a verificação é principalmente visual (🖐️). Os componentes de `src/ui/` devem expor funções que **retornam `HTMLElement`** (ou recebem um container), sem acessar a API diretamente.

### [X] T10 — Ícones SVG
**Ref.:** PRD 5.5, 4.6
**Escopo:**
- Criar em `src/assets/icons/` os 17 SVGs do conjunto mínimo do PRD 5.5 (`viewBox="0 0 24 24"`, `stroke="currentColor"`, `fill="none"`, traço 1.5–2).
- `src/ui/icons.ts`: importa os SVGs com `?raw` e exporta `createIcon(key: IconKey | ExtraIconKey, className?: string): HTMLElement` (wrapper `<span aria-hidden="true">` com o SVG).
- Remover o `.gitkeep` de `assets/icons`.

**Critério de aprovação:**
- [X] Os 17 arquivos existem; todos têm `viewBox="0 0 24 24"` e usam `currentColor` (`grep -L currentColor src/assets/icons/*.svg` não retorna nada).
- [X] Todo `IconKey` da T05 tem um SVG correspondente (o TypeScript acusa erro se faltar algum, via tipagem do registro).
- [X] `npm run build` passa.
- [X] 🖐️ Renderizar temporariamente todos os ícones numa grade: todos aparecem, legíveis e mudando de cor com `text-*`. Remover a grade depois.

> Nota: Critérios 🖐️ conferidos na Fase 4 com Chrome headless (puppeteer-core + axe-core, 73 checagens contra o build de produção e a API real, com mocks onde o critério pede). Ícones desenhados no próprio projeto (traço 1,75). O registro `Record<AnyIconKey, string>` foi testado removendo um ícone, e o `tsc` acusa TS2741. O CSS `.icon > svg` faz o SVG ocupar o span, e o tamanho vem da classe. A grade foi renderizada num HTML temporário. O `snow` foi redesenhado (flocos em asterisco) porque estava igual ao `drizzle`.

---

### [X] T11 — Layout base, barra de busca e Empty State
**Ref.:** PRD 5.1, 5.4 (Busca, Estados), 2.3 (Inicial), RF-01, RF-02, RN-01, RNF-03
**Escopo:**
- `main.ts` monta o esqueleto: `<header>` com a busca centralizada e `<main>` com um container de conteúdo que tem `aria-live="polite"`.
- `src/ui/searchBar.ts`: `<form>` com `<label>` visualmente oculto ("Nome da cidade"), input com ícone de lupa, placeholder "Buscar cidade…" e botão "Buscar". Expõe `onSubmit(callback)` e `setLoading(boolean)` (mostra spinner e `aria-busy` no botão, sem desabilitar os controles — decisão 8 do PRD).
- `src/ui/states.ts`: `renderEmptyState()` com os textos do PRD 2.3.
- Por enquanto, o submit só faz `console.log` do termo com `trim` e ignora termos vazios.

**Critério de aprovação:**
- [X] `npm run build` passa.
- [X] 🖐️ Ao abrir a página: busca centralizada no topo (máx. 560 px) + Empty State com "Pesquise uma cidade" (CA-01).
- [X] 🖐️ Enter e clique no botão disparam o submit; termo vazio ou só com espaços **não** gera log (CA-02).
- [X] 🖐️ Tab alcança o input e o botão, ambos com foco visível.
- [X] O `<label>` existe e está associado ao input (`for`/`id`).

> Nota: Critérios 🖐️ conferidos na Fase 4 com Chrome headless (puppeteer-core + axe-core, 73 checagens contra o build de produção e a API real, com mocks onde o critério pede). Os anúncios vão para um `<p role="status" aria-live="polite" class="sr-only">` separado, e não para o container de conteúdo. Assim o leitor de tela lê uma frase curta em vez de todos os cards. Conforme a decisão 8 do PRD, `setLoading` não desabilita os controles. Também há um `<h1 class="sr-only">Clima</h1>` para a hierarquia de títulos. O critério de "não gera log" foi conferido como 0 requisições à API.

---

### [X] T12 — Fluxo de busca com Loading e Sem resultado
**Ref.:** PRD 2.2, 2.3, 4.5, 5.4 (Estados), RF-05, RF-06, RF-10, RN-06
**Escopo:**
- `states.ts`: `renderLoading()` (skeleton no formato da sidebar + cards, com `animate-pulse`) e `renderNoResults()` (textos do PRD 2.3).
- `main.ts`: implementar `handleSearch` como no PRD 4.5 (AbortController, ignorar resposta obsoleta) usando `searchCityWeather`.
- Sucesso **provisório**: mostrar só o texto `"{name}, {countryCode}"`, via `textContent`. Será trocado na T13.
- Anunciar "Carregando…" e o resultado na região `aria-live`.

**Critério de aprovação:**
- [X] `npm run build` e `npm test` passam.
- [X] 🖐️ Buscar "São Paulo": aparece o skeleton e depois "São Paulo, BR". Na aba Network, exatamente 2 requisições (geocoding + forecast).
- [X] 🖐️ Buscar "xyzabc123": skeleton e depois "Nenhum resultado encontrado" (CA-04); só 1 requisição.
- [X] 🖐️ Durante o loading, o botão mostra o spinner (`aria-busy="true"`) e input e botão continuam habilitados (decisão 8 do PRD); ao terminar, o spinner some e o texto digitado é mantido.
- [X] 🖐️ Com a rede em "Offline" no DevTools: "Nenhum resultado encontrado".
- [X] 🖐️ Buscar "Tóquio" e, logo em seguida, "Lisboa" (rede "Slow 4G" ajuda): só "Lisboa, PT" aparece no fim (CA-08).

> Nota: Critérios 🖐️ conferidos na Fase 4 com Chrome headless (puppeteer-core + axe-core, 73 checagens contra o build de produção e a API real, com mocks onde o critério pede). Substituto automático: um teste temporário contra a API real (já apagado), usando o mesmo `searchCityWeather` da tela, confirmou: "São Paulo" → BR com 2 requisições; "xyzabc123" → `null` com 1 requisição; "Tóquio" cancelada por "Lisboa" → só PT; "Tóquio" → `Asia/Tokyo`.

---

### [X] T13 — Sidebar (card de destaque)
**Ref.:** PRD 2.5 (Sidebar), 5.1, 5.3, 5.4 (Sidebar), RF-07, RF-11, RN-07, RN-08, RN-09
**Escopo:**
- `src/ui/sidebar.ts`: `createSidebar(data: CityWeather): HTMLElement` com temperatura, "Cidade, PAÍS", data + hora (via `format.ts`), badge Dia/Noite com ícone, e ícone grande + label da condição (via `getWeatherInfo`).
- Gradiente de dia ou de noite conforme `isDay`, com os tokens do PRD 5.2.
- Unidades vindas de `units` (nunca fixas no código).
- Montar o layout de sucesso em `main.ts`: sidebar à esquerda (320 px) + área principal à direita, ainda vazia. Substitui o sucesso provisório da T12.

**Critério de aprovação:**
- [X] `npm run build` passa.
- [X] `grep -n "innerHTML" src/ui/sidebar.ts` só aparece para SVG local, ou não aparece.
- [X] 🖐️ Buscar "São Paulo": temperatura com vírgula decimal e unidade (ex.: "24,3 °C"), "São Paulo, BR", data no formato "dia-da-semana, DD/MM/AAAA", hora HH:MM, badge Dia/Noite e condição em PT-BR com ícone (CA-03, parte da sidebar).
- [X] 🖐️ Buscar uma cidade onde agora é noite e outra onde é dia (ex.: "Tóquio" e "São Paulo", conforme o horário): os gradientes e os ícones mudam (sol ↔ lua).
- [X] 🖐️ Buscar "Tóquio": a hora exibida é a de Tóquio, não a do computador (CA-09).
- [X] 🖐️ A hierarquia tipográfica segue o PRD 5.3 (temperatura `text-7xl font-light` como maior elemento).

> Nota: Critérios 🖐️ conferidos na Fase 4 com Chrome headless (puppeteer-core + axe-core, 73 checagens contra o build de produção e a API real, com mocks onde o critério pede). Data e hora aparecem como "sexta-feira, 25/12/2026 · 18:45". O anúncio do leitor de tela inclui a temperatura e a condição. **Atenção para a T17:** texto branco sobre `--color-day-from` (#38BDF8) tem contraste de ~2,1:1, abaixo do AA.

---

### [X] T14 — Cards de detalhes
**Ref.:** PRD 2.5 (Cards), 4.4 (opcionais), 5.3, 5.4 (Cards), RF-08, RN-07
**Escopo:**
- `src/ui/detailsCards.ts`: `createDetailsCards(weather: WeatherData): HTMLElement` com os cards Sensação térmica, Umidade, Vento (velocidade + `"{graus}° {cardinal}"` + seta girada) e Probabilidade de precipitação. O card de Precipitação só aparece se `precipitation` existir.
- Seta do vento: rotação `direção + 180°`, com comentário no código explicando a convenção (PRD 5.4).
- Grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, `gap-4`, fundo `surface`, `shadow-sm`, cantos `--radius-card`.
- Inserir na área principal do layout de sucesso.

**Critério de aprovação:**
- [X] `npm run build` passa.
- [X] 🖐️ Buscar "São Paulo": 5 cards visíveis, cada um com ícone, rótulo em caixa alta e valor com unidade da API (CA-03, parte dos cards).
- [X] 🖐️ O card de vento mostra, por exemplo, "165° SSE", e a seta aparece girada (conferir no DevTools que `rotate(345deg)` foi aplicado para 165°).
- [X] 🖐️ Mockando temporariamente uma resposta sem `precipitation` (ex.: comentando o campo no parse), o card some e o layout não quebra. Desfazer o mock depois.

> Nota: Critérios 🖐️ conferidos na Fase 4 com Chrome headless (puppeteer-core + axe-core, 73 checagens contra o build de produção e a API real, com mocks onde o critério pede). O rótulo ficou "Probabilidade de chuva" (o PRD 2.5 diz "precipitação"; o desenho 5.1 usa "Prob. chuva"). A seta gira `(direção + 180) % 360` (165° → 345°), com comentário no código. **Atenção para a T17:** texto branco sobre `--color-primary` (#0284C7) tem ~4,1:1, abaixo de 4,5:1 para texto normal (afeta o botão "Buscar" e o item "Agora").

---

### [X] T15 — Faixa horária
**Ref.:** PRD 2.5 (Faixa horária), 4.7 (`nextHours`), 5.3, 5.4 (Faixa horária), RF-09
**Escopo:**
- `src/ui/hourlyStrip.ts`: `createHourlyStrip(weather: WeatherData): HTMLElement | null` com título "Próximas 24 horas" e itens (hora + temperatura) a partir de `nextHours(hourly, current.time, 24)`.
- O primeiro item tem o rótulo "Agora" e fundo `primary`; os demais mostram "18h", "19h"…
- Rolagem horizontal **interna** (`overflow-x-auto snap-x`), itens de ~64 px.
- Retorna `null` (a seção não é renderizada) se `hourly` estiver vazio.
- Inserir abaixo dos cards.

**Critério de aprovação:**
- [X] `npm run build` passa.
- [X] 🖐️ Buscar "São Paulo": até 24 itens, o primeiro "Agora" destacado e a hora seguinte = hora atual da cidade + 1.
- [X] 🖐️ A faixa rola na horizontal dentro do próprio container; a página **não** ganha rolagem horizontal.
- [X] 🖐️ Temperaturas com vírgula decimal (ex.: "6,5°").

> Nota: Critérios 🖐️ conferidos na Fase 4 com Chrome headless (puppeteer-core + axe-core, 73 checagens contra o build de produção e a API real, com mocks onde o critério pede). A lista tem `tabIndex=0` e `aria-label` para poder ser rolada pelo teclado. A temperatura usa unidade compacta ("6,5°").

---

## Fase 4 — Polimento e verificação

### [X] T16 — Responsividade
**Ref.:** PRD 5.1 (Tablet, Mobile), RNF-02
**Escopo:**
- Desktop (≥ 1024 px): sidebar fixa de 320 px + área principal.
- Tablet (640–1023 px): sidebar vira card de destaque em largura total, no topo; cards em 2 colunas.
- Mobile (< 640 px): tudo empilhado, gutter de 16 px; botão de busca pode virar só ícone (com `aria-label="Buscar"`).
- Empty State, Loading e Sem resultado centralizados em todos os tamanhos.

**Critério de aprovação:**
- [X] 🖐️ No DevTools (modo responsivo), conferir 360, 768, 1024 e 1920 px nos 4 estados (inicial, loading, sucesso, sem resultado): layout conforme o PRD 5.1 e **sem rolagem horizontal da página** (CA-11).
- [X] 🖐️ Em 360 px, nenhum texto cortado ou sobreposto (testar com cidade de nome longo, ex.: "São José dos Campos").

> Nota: conferido em 360, 768, 1024 e 1920 px nos 4 estados, com nome longo ("São José dos Campos") e "-12,5 °C": sem rolagem horizontal da página e sem nada transbordando na sidebar. Sidebar de 320 px ao lado dos cards a partir de 1024 px (3 colunas); em largura total acima dos cards abaixo disso (2 colunas a partir de 640 px, 1 abaixo); gutter de 16 px. Ajustes: grids com `grid-cols-1` explícito (impede que a faixa horária alargue a coluna), temperatura `text-6xl` abaixo de 640 px (a 72 px, "-12,5 °C" não cabia em 360 px), botão só com a lupa no mobile (texto "Buscar" em `sr-only`) e skeleton da sidebar com a mesma altura da real (~400 px), para evitar salto de layout.

---

### [X] T17 — Acessibilidade e microinterações
**Ref.:** PRD 5.6, RNF-03, CA-12
**Escopo:**
- Revisar `aria-hidden` nos ícones decorativos; o ícone de condição e o de dia/noite são acompanhados de texto visível.
- Fade-in de 150–200 ms ao exibir o resultado.
- `motion-reduce:animate-none` / `motion-reduce:transition-none` nas animações, no pulse do skeleton e no spinner.
- Conferir contraste ≥ 4,5:1 nos textos, inclusive no texto branco sobre os gradientes de dia e de noite. Se reprovar, escurecer o gradiente e **registrar uma nota** na tarefa.

**Critério de aprovação:**
- [X] 🖐️ Lighthouse (aba Accessibility) com nota ≥ 95 na tela de sucesso.
- [X] 🖐️ Navegação só pelo teclado: buscar, ver o resultado e buscar de novo sem usar o mouse (CA-12).
- [ ] 🖐️ Com o leitor de tela (Narrador do Windows ou NVDA), "Carregando…" e o resultado são anunciados.
- [X] 🖐️ Com "Reduzir movimento" ativado no SO (ou emulado no DevTools > Rendering), não há animações.

> Nota: Lighthouse (user flow, Chrome 4x mais lento): acessibilidade **100** no Empty State e **100** na tela de sucesso; carga inicial com 100 em performance, acessibilidade e boas práticas (FCP 1,0 s). O axe-core não achou violações (WCAG 2.1 A/AA + best-practice) nos estados inicial, sucesso de dia, sucesso de noite e sem resultado. **Contraste:** reprovavam o gradiente de dia (2,1–2,8:1), o `primary` (4,1:1), o `muted` sobre o fundo (4,34:1), a data em branco/80 (4,4:1) e o badge em branco/20 (~4:1). Novos valores: `primary` e gradiente de dia em sky-700/800, `muted` em slate-600, data em branco/90 e badge com `bg-black/20`, todos ≥ 4,5:1 (PRD 5.2 atualizado). Fade-in de 180 ms. Com "reduzir movimento", pulse, spin, fade e transições ficam desligados. **Leitor de tela:** não testei com Narrador/NVDA. O conferido foi que a região `role="status"` recebe "Carregando…" e depois "Clima em São Paulo, BR: 26,5 °C, Chuvisco leve.", e o axe valida a semântica. Falta o usuário confirmar com um leitor real.

---

### [X] T18 — Verificação final de aceite
**Ref.:** PRD 4.8 (CA-01 a CA-12), RNF-01, RNF-05, RNF-08
**Escopo:** nenhuma funcionalidade nova. Apenas conferir, corrigir o que falhar e registrar o resultado.

**Critério de aprovação:**
- [X] `npm run build` e `npm test` passam.
- [X] `grep -rn "open-meteo.com" src --include=*.ts` só aparece em `services/openMeteo.ts` e em testes (CA-10).
- [X] `grep -rn "innerHTML" src` só aparece para SVG local ou template estático (RNF-08). Listar cada ocorrência numa nota.
- [X] Tamanho do build: soma de JS + CSS em `dist/assets` < 50 KB gzip (RNF-01). Registrar os valores numa nota.
- [X] Sem `console.log` esquecido em `src/` (fora de testes).
- [X] 🖐️ Percorrer CA-01 a CA-12 do PRD 4.8 e marcar o resultado de cada um na tabela abaixo.

| CA | Resultado | Observação |
|---|---|---|
| CA-01 | ✅ | Empty State visível; sem sidebar/cards |
| CA-02 | ✅ | vazio e só espaços: 0 requisições |
| CA-03 | ✅ | São Paulo: 2 requisições; sidebar, 5 cards e 24 horas preenchidos |
| CA-04 | ✅ | "xyzabc123": "Nenhum resultado encontrado", 1 requisição |
| CA-05 | ✅ | modo offline e HTTP 500 (teste T09): "Nenhum resultado encontrado" |
| CA-06 | ✅ | teste (T09) + navegador com mock sem `relative_humidity_2m` |
| CA-07 | ✅ | teste (T07) + navegador com mock: "Condição indisponível" |
| CA-08 | ✅ | Tóquio → Lisboa com rede lenta: só "Lisboa, PT" |
| CA-09 | ✅ | navegador em America/Sao_Paulo: exibiu 07:15, Tóquio estava às 07:17 (a API arredonda em 15 min) |
| CA-10 | ✅ | só `services/openMeteo.ts` (+ o teste dele) |
| CA-11 | ✅ | 360 px: empilhado, sem rolagem horizontal nos 4 estados |
| CA-12 | ✅ | Tab → digitar → Enter → nova busca só com teclado; faixa horária focável. Leitor de tela real: pendente (ver T17) |

> Nota: tamanhos do build: JS 5.868 B + CSS 4.655 B gzip = **~10,3 KB** (limite de 50 KB). `innerHTML`: só `src/ui/icons.ts:60` (SVG local); a outra ocorrência é um comentário. `open-meteo.com` aparece só em `services/openMeteo.ts` e no teste dele. Nenhum `console.*` em `src/`. O TBT de 460 ms que o Lighthouse mostrou no trecho da busca vem da instrumentação (digitação simulada): medindo as long tasks do próprio app, a busca tem **0** long tasks, com e sem CPU 4x mais lenta.

> Nota (auditoria de 25/12/2026): verificação refeita do zero. `tsc`, `npm run build` e `npm test` (151 testes) passaram. A bateria de 73 checagens passou em três ambientes: Chrome + `npm run dev`, Chrome + build de produção e Edge + build de produção. Primeira renderização de 969 ms (Lighthouse, 4G lento simulado + CPU 4x mais lenta), dentro do RNF-01 (< 1 s) com pouca margem. O "Performance: 0" do snapshot pós-busca no Lighthouse não indica problema: nesse modo não há nenhuma métrica com peso. **Não verificado:** Firefox e Safari (RNF-04; não instalados nesta máquina) e leitor de tela real (T17).
