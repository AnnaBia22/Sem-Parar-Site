// Título e descrição de cada página, num lugar só.
// Usado pelo site (router) e pelo build (seo-plugin.js), que grava as etiquetas no HTML:
// WhatsApp, Instagram e outros não rodam JavaScript, então precisam delas prontas.

export const SITE_URL = 'https://www.sempararprojeto.com.br'
export const SITE_NAME = 'Projeto Sem Parar'
export const IMAGEM_PREVIA = `${SITE_URL}/previa-link.png`

const curso = (area) => ({
  titulo: `Curso de ${area} | ${SITE_NAME}`,
  descricao: `Curso gratuito de ${area} para meninas que querem participar de olimpíadas científicas: inscrições, aulas e materiais.`,
})

export const PAGINAS = {
  '/': {
    titulo: `${SITE_NAME} | Meninas ensinando meninas`,
    descricao: 'Cursos preparatórios gratuitos para olimpíadas científicas, feitos por meninas para meninas de todo o Brasil, desde 2018.',
  },
  '/cursos': {
    titulo: `Cursos gratuitos para olimpíadas | ${SITE_NAME}`,
    descricao: 'Astronomia, Biologia, Física, Informática, Matemática e Química: conheça os cursos gratuitos do Sem Parar para olimpíadas científicas.',
  },
  '/cursos/astronomia': curso('Astronomia'),
  '/cursos/biologia': curso('Biologia'),
  '/cursos/fisica': curso('Física'),
  '/cursos/informatica': curso('Informática'),
  '/cursos/matematica': curso('Matemática'),
  '/cursos/quimica': curso('Química'),
  '/noticias': {
    titulo: `Notícias | ${SITE_NAME}`,
    descricao: 'Novidades do Projeto Sem Parar e das olimpíadas científicas: conquistas, eventos e dicas de estudo.',
  },
  '/quem-somos': {
    titulo: `Quem somos | ${SITE_NAME}`,
    descricao: 'Conheça a história do Sem Parar e as voluntárias que ensinam meninas de todo o Brasil para olimpíadas científicas.',
  },
  '/fale-conosco': {
    titulo: `Fale conosco | ${SITE_NAME}`,
    descricao: 'Ficou com alguma dúvida? Fale com o Projeto Sem Parar por e-mail, Instagram ou LinkedIn.',
  },
}

const definir = (tag, atributo, nome, campo, valor) => {
  let el = document.head.querySelector(`${tag}[${atributo}="${nome}"]`)
  if (!el) {
    el = document.createElement(tag)
    el.setAttribute(atributo, nome)
    document.head.appendChild(el)
  }
  el.setAttribute(campo, valor)
}

// Atualiza a aba do navegador e as etiquetas que o Google lê ao trocar de página.
export function aplicarSeo(path, extra = {}) {
  const caminho = path.replace(/\/+$/, '') || '/'
  const { titulo, descricao } = { ...(PAGINAS[caminho] || PAGINAS['/']), ...extra }
  document.title = titulo
  definir('meta', 'name', 'description', 'content', descricao)
  definir('meta', 'property', 'og:title', 'content', titulo)
  definir('meta', 'property', 'og:description', 'content', descricao)
  definir('meta', 'property', 'og:url', 'content', SITE_URL + caminho)
  definir('link', 'rel', 'canonical', 'href', SITE_URL + caminho)
}
