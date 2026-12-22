// Salva uma cópia do conteúdo do Strapi em public/fallback/snapshot.json.
// Roda sozinho antes de cada build (npm run build), inclusive na Vercel.
// Se o backend estiver fora do ar, mantém a cópia anterior e o build segue normalmente.
//
// Para atualizar a cópia guardada no GitHub: rode `npm run snapshot` com o backend no ar e faça commit do arquivo.

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { ENDPOINTS, noticiaEndpoint } from '../src/lib/endpoints.js'

const OUT = new URL('../public/fallback/snapshot.json', import.meta.url)
const API = (process.env.VITE_API_URL || 'http://localhost:1337').replace(/\/$/, '')
const TIMEOUT_MS = 15000

const get = async (path) => {
  const res = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const body = await res.json()
  if (!body || !('data' in body)) throw new Error('resposta sem "data"')
  return body
}

let snapshot = {}
try {
  snapshot = JSON.parse(await readFile(OUT, 'utf8'))
} catch {
  // Primeira vez: começa vazio.
}

let atualizados = 0
let falhas = 0
const salvar = async (path) => {
  try {
    const body = await get(path)
    const vazio = (b) => b?.data == null || (Array.isArray(b.data) && b.data.length === 0)
    // Um backend recém-recriado e vazio não deve apagar uma cópia boa.
    if (vazio(body) && snapshot[path] && !vazio(snapshot[path])) {
      throw new Error('backend respondeu vazio')
    }
    snapshot[path] = body
    atualizados++
    return snapshot[path]
  } catch (error) {
    falhas++
    console.warn(`[snapshot] mantendo cópia anterior de ${path} (${error.message})`)
    return null
  }
}

await Promise.all(Object.values(ENDPOINTS).map(salvar))

const noticias = snapshot[ENDPOINTS.noticias]?.data || []
await Promise.all(noticias.map((n) => salvar(noticiaEndpoint(n.documentId || n.id))))

await mkdir(new URL('.', OUT), { recursive: true })
await writeFile(OUT, JSON.stringify(snapshot, null, 2) + '\n')
console.log(`[snapshot] ${atualizados} consultas atualizadas, ${falhas} mantidas da cópia anterior (${API}).`)
