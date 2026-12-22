import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { PAGINAS, SITE_URL, SITE_NAME, IMAGEM_PREVIA } from './src/lib/seo.js'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const etiquetas = (caminho) => {
  const { titulo, descricao } = PAGINAS[caminho]
  const linhas = [
    `<title>${esc(titulo)}</title>`,
    `<meta name="description" content="${esc(descricao)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:title" content="${esc(titulo)}" />`,
    `<meta property="og:description" content="${esc(descricao)}" />`,
    `<meta property="og:image" content="${IMAGEM_PREVIA}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Projeto Sem Parar: meninas ensinando meninas" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]
  // O index.html também atende endereços sem arquivo próprio (como /noticias/123),
  // então a página inicial não fixa um endereço: o router preenche depois.
  if (caminho !== '/') {
    linhas.push(`<meta property="og:url" content="${SITE_URL}${caminho}" />`)
    linhas.push(`<link rel="canonical" href="${SITE_URL}${caminho}" />`)
  }
  return linhas.join('\n    ')
}

// Grava um HTML por página (ex.: dist/cursos/index.html) com as etiquetas certas, além do sitemap.
export default function seoPlugin() {
  let outDir
  let ehBuild = false
  return {
    name: 'sem-parar-seo',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
      ehBuild = config.command === 'build'
    },
    transformIndexHtml(html) {
      if (!html.includes('<!--seo-->')) throw new Error('index.html precisa do marcador <!--seo-->')
      return ehBuild ? html : html.replace('<!--seo-->', etiquetas('/'))
    },
    async closeBundle() {
      if (!ehBuild) return
      const base = await readFile(path.join(outDir, 'index.html'), 'utf8')
      for (const caminho of Object.keys(PAGINAS)) {
        const pasta = path.join(outDir, caminho)
        await mkdir(pasta, { recursive: true })
        await writeFile(path.join(pasta, 'index.html'), base.replace('<!--seo-->', etiquetas(caminho)))
      }
      const urls = Object.keys(PAGINAS).map((c) => `  <url><loc>${SITE_URL}${c}</loc></url>`).join('\n')
      await writeFile(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      )
    },
  }
}
