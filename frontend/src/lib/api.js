import { baseUrl } from '../constants/api.js'

// Busca conteúdo do Strapi com plano B: se o backend não responder,
// o site usa (1) a última cópia salva no navegador da visitante ou
// (2) a cópia publicada junto com o site (public/fallback/snapshot.json).
// Assim as páginas continuam mostrando conteúdo em vez de "Carregando..." para sempre.

const TIMEOUT_MS = 8000
const CACHE_PREFIX = 'semparar-cache:'

let snapshotPromise = null
const loadSnapshot = () => {
  snapshotPromise ??= fetch('/fallback/snapshot.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
  return snapshotPromise
}

const readCache = (path) => {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + path)
    return raw ? JSON.parse(raw).body : null
  } catch {
    return null
  }
}

const writeCache = (path, body) => {
  try {
    localStorage.setItem(CACHE_PREFIX + path, JSON.stringify({ savedAt: Date.now(), body }))
  } catch {
    // Navegador sem espaço ou em modo privado: segue sem salvar.
  }
}

const fetchLive = async (path) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${baseUrl}${path}`, { signal: controller.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

// Devolve { data, fromFallback }, no mesmo formato que o axios devolvia (res.data = corpo da resposta).
export async function apiGet(path) {
  try {
    const body = await fetchLive(path)
    writeCache(path, body)
    return { data: body, fromFallback: false }
  } catch (error) {
    const cached = readCache(path)
    if (cached) {
      console.warn(`[api] ${path} indisponível; usando a cópia salva no navegador.`, error)
      return { data: cached, fromFallback: true }
    }
    const snapshot = await loadSnapshot()
    if (snapshot[path]) {
      console.warn(`[api] ${path} indisponível; usando a cópia publicada com o site.`, error)
      return { data: snapshot[path], fromFallback: true }
    }
    throw error
  }
}

// Monta a URL de uma imagem. Imagens do Cloudinary já vêm completas;
// "/uploads/..." é do Strapi; outros caminhos ("/time/...", "/fallback/...") são do próprio site.
export function mediaUrl(url) {
  if (!url) return null
  if (url.startsWith('http')) return url
  if (url.startsWith('/uploads/')) return `${baseUrl}${url}`
  return url
}
