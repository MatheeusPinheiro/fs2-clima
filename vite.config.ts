import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// O GitHub Pages publica o repositório em https://matheeuspinheiro.github.io/fs2-clima/,
// então o build precisa gerar os caminhos dos assets com esse prefixo.
// O `npm run preview` usa o mesmo prefixo, para servir o build como o Pages serve
// (http://localhost:4173/fs2-clima/). Só o `npm run dev` fica na raiz (http://localhost:5173/).
const GITHUB_PAGES_BASE = '/fs2-clima/'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? GITHUB_PAGES_BASE : '/',
  plugins: [tailwindcss()],
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
}))
