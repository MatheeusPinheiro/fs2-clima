<div align="center">

# ☁️ Clima

**Consulte o clima de qualquer cidade do mundo, em tempo real, com uma única busca.**

[![Deploy](https://github.com/MatheeusPinheiro/fs2-clima/actions/workflows/deploy.yml/badge.svg)](https://github.com/MatheeusPinheiro/fs2-clima/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/testes-151_passando-6E9F18?logo=vitest&logoColor=white)
![Lighthouse a11y](https://img.shields.io/badge/Lighthouse_a11y-100-0CCE6B?logo=lighthouse&logoColor=white)

### [🔗 Acessar a aplicação](https://matheeuspinheiro.github.io/fs2-clima/)

<br />

<img src=".github/assets/desktop.png" alt="Tela de resultado no desktop: card de destaque com 26,2 °C em São Paulo, cards de sensação térmica, umidade, vento, probabilidade de chuva e precipitação, e faixa com as próximas 24 horas" width="820" />

</div>

---

## 📌 Sobre o projeto

Aplicação web que recebe o nome de uma cidade e mostra as condições do tempo **agora**: temperatura, sensação térmica, umidade, vento (velocidade e direção), chance de chuva, precipitação e a temperatura das **próximas 24 horas**, tudo no **fuso horário da cidade pesquisada**.

O projeto foi feito **sem framework de UI** (Vanilla TypeScript + DOM API), com foco em arquitetura limpa, tratamento rigoroso de dados externos, acessibilidade e testes.

<table>
  <tr>
    <td align="center" width="62%">
      <img src=".github/assets/empty-state.png" alt="Tela inicial com o campo de busca e a mensagem 'Pesquise uma cidade'" />
      <br /><sub><b>Estado inicial</b></sub>
    </td>
    <td align="center" width="38%">
      <img src=".github/assets/mobile.png" alt="Versão mobile com a busca compacta, o card de destaque e os cards de detalhes empilhados" width="260" />
      <br /><sub><b>Mobile</b></sub>
    </td>
  </tr>
</table>

## ✨ Funcionalidades

- 🔎 **Busca em uma etapa:** o usuário digita a cidade; por trás, a aplicação encadeia **geocodificação → previsão** com um único estado de carregamento.
- 🌡️ **Clima atual completo:** temperatura, sensação térmica, umidade, vento com **seta de direção** e ponto cardeal (ex.: `226° SO`), probabilidade de chuva e precipitação.
- 🕐 **Próximas 24 horas** a partir da hora atual da cidade, em uma faixa com rolagem horizontal.
- 🌗 **Tema dia/noite:** o card de destaque muda de cor e de ícone conforme for dia ou noite na cidade.
- 🌍 **Fuso horário correto:** buscar "Tóquio" mostra a hora de Tóquio, não a do seu computador.
- 🇧🇷 **Tudo em PT-BR:** as 29 condições do tempo (códigos WMO) traduzidas, números com vírgula decimal e datas `DD/MM/AAAA`.
- ⚡ **Busca cancelável:** uma nova busca enquanto outra carrega cancela a anterior, então resposta atrasada nunca sobrescreve a mais recente.
- 📱 **Responsivo** de 360 px a 1920 px, sem rolagem horizontal.
- ♿ **Acessível:** navegação completa por teclado, foco visível, anúncios para leitores de tela e contraste AA.

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| Linguagem | **TypeScript** em modo `strict` |
| Build / dev server | **Vite 8** |
| UI | **Vanilla DOM API**, sem framework |
| Estilo | **Tailwind CSS 4** com design tokens via `@theme` |
| Testes | **Vitest** |
| Dados | [**Open-Meteo**](https://open-meteo.com/): geocoding + forecast, API pública e sem chave |
| CI/CD | **GitHub Actions → GitHub Pages** |

## 🏗️ Arquitetura

```mermaid
flowchart LR
    UI["UI<br/>(src/ui + main.ts)"] -->|searchCityWeather| S["Serviço<br/>services/openMeteo.ts"]
    S -->|1. nome da cidade| G[(Geocoding API)]
    S -->|2. lat, lon, timezone| F[(Forecast API)]
    S -->|resposta bruta| V["Validação<br/>utils/validate.ts"]
    V -->|tipos de domínio ou null| S
    S -->|CityWeather ou null| UI
```

```
src/
├─ main.ts               # monta o layout e orquestra a busca (estados + cancelamento)
├─ services/
│  └─ openMeteo.ts       # ÚNICO ponto de acesso à API (timeout, abort, nunca lança erro)
├─ utils/
│  ├─ validate.ts        # converte JSON desconhecido em tipos de domínio, com validação em runtime
│  └─ format.ts          # datas, horas, números pt-BR, ponto cardeal, próximas 24 h
├─ constants/
│  └─ weatherCodes.ts    # 29 códigos WMO → texto PT-BR + ícone (variante dia/noite)
├─ types/weather.ts      # tipos de domínio e das respostas brutas da API
├─ ui/                   # componentes que retornam HTMLElement (busca, sidebar, cards, faixa, estados)
└─ assets/icons/         # 17 ícones SVG próprios, coloridos via currentColor
```

## 🧠 Decisões técnicas em destaque

<details>
<summary><b>Isolamento total da API</b></summary>

<br />

Nenhum componente faz `fetch`. Toda comunicação com a Open-Meteo passa por `services/openMeteo.ts`, que:

- valida os parâmetros **antes** de requisitar (nome vazio, coordenada inválida → `null`, sem chamar a rede);
- aplica **timeout de 10 s** combinado ao sinal de cancelamento do usuário (`AbortSignal.any` + `AbortSignal.timeout`);
- **nunca lança exceção**: erro de rede, HTTP ≠ 2xx, JSON inválido, timeout e abort viram `null`.

Assim a UI lida com apenas dois cenários: **dados válidos** ou **nenhum resultado**.
</details>

<details>
<summary><b>Validação em runtime sem bibliotecas</b></summary>

<br />

A resposta da API é tratada como `unknown` e passa por *type guards* em `utils/validate.ts`. Campos obrigatórios ausentes (ou de tipo errado) invalidam a resposta; campos opcionais (`weather_code`, `precipitation`, dados horários) degradam com elegância: o card some ou aparece "Condição indisponível". As unidades exibidas vêm da própria API (`current_units`), sem nenhuma fixa no código.
</details>

<details>
<summary><b>Fuso horário sem armadilhas</b></summary>

<br />

A API devolve a hora local da cidade **sem offset** (`"2026-12-25T17:45"`). Passar isso por `new Date()` faria o navegador interpretar no fuso dele e mostrar a hora errada. Por isso `format.ts` faz parse manual da string, e um teste roda as formatações sob `Asia/Tokyo`, `America/Sao_Paulo` e `UTC` para garantir resultados idênticos.
</details>

<details>
<summary><b>Busca concorrente segura</b></summary>

<br />

Cada busca cria um `AbortController`; uma nova busca aborta a anterior, e a resposta de uma busca obsoleta é descartada. Buscar "Tóquio" e logo em seguida "Lisboa" sempre termina mostrando Lisboa.
</details>

<details>
<summary><b>Segurança contra XSS</b></summary>

<br />

Todo texto vindo da API entra no DOM via `textContent` (helper `el()` em `ui/dom.ts`). `innerHTML` só é usado para os SVGs locais do próprio projeto.
</details>

<details>
<summary><b>Acessibilidade medida, não presumida</b></summary>

<br />

- As cores foram **recalculadas para contraste WCAG AA (≥ 4,5:1)**. A paleta inicial reprovava em cinco pontos (de 2,1:1 a 4,3:1) e foi ajustada.
- Uma região `role="status"` anuncia "Carregando…" e um resumo do resultado ("Clima em São Paulo, BR: 26,2 °C, Nublado.").
- Animações respeitam `prefers-reduced-motion`.
- **Lighthouse Accessibility: 100** tanto na tela inicial quanto na tela de resultado.
</details>

## 📊 Qualidade

| Métrica | Resultado |
|---|---|
| Testes unitários (Vitest) | **151 passando**: serviço com `fetch` mockado, validação, formatação e códigos WMO |
| Lighthouse (carga inicial) | **100** Performance · **100** Accessibility · **100** Best Practices |
| Primeira renderização | **~970 ms** em 4G lento simulado com CPU 4x mais lenta |
| Bundle de produção | **~10 KB** gzip (JS + CSS) |
| Dependências de runtime | **0** |

## 🚀 Como rodar localmente

**Pré-requisito:** Node.js `20.19+` ou `22.12+`.

```bash
git clone https://github.com/MatheeusPinheiro/fs2-clima.git
cd fs2-clima
npm install
npm run dev
```

Acesse `http://localhost:5173`.

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com HMR |
| `npm test` | Roda a suíte de testes uma vez |
| `npm run test:watch` | Testes em modo watch |
| `npm run build` | Checagem de tipos (`tsc`) + build de produção em `dist/` |
| `npm run preview` | Serve o build como no GitHub Pages (`/fs2-clima/`) |

## 🔄 CI/CD

A cada push na `main`, o workflow [`deploy.yml`](.github/workflows/deploy.yml) executa:

```
npm ci  →  npm test  →  npm run build  →  deploy no GitHub Pages
```

Se algum teste falhar, **nada é publicado**.

## 📐 Processo de desenvolvimento

O projeto foi construído de forma orientada por especificação, e os documentos estão versionados em [`.docs/`](.docs):

1. [**Brain dump**](.docs/brain-dump.md): ideia inicial e requisitos brutos.
2. [**PRD**](.docs/prd.md): requisitos funcionais e não funcionais, regras de negócio, contratos técnicos, design tokens e um registro das decisões tomadas.
3. [**Tasks**](.docs/tasks.md): 18 tarefas incrementais, cada uma com **critérios de aprovação verificáveis**, implementadas e validadas uma a uma.

## 🙏 Créditos

Dados meteorológicos fornecidos pela [Open-Meteo](https://open-meteo.com/) sob licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

---

<div align="center">

Feito por [**MatheeusPinheiro**](https://github.com/MatheeusPinheiro)

</div>
