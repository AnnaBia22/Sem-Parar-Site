// Todas as consultas que o site faz ao Strapi ficam aqui, num lugar só.
// O script scripts/snapshot.mjs usa esta mesma lista para salvar uma cópia
// do conteúdo, que o site mostra quando o backend estiver fora do ar.

export const ENDPOINTS = {
  home: '/api/home?populate[banner_destaques][populate]=imagem&populate[cursos_abertos][populate]=icon&populate[lista_depoimentos]=*',
  paginaCurso: '/api/pagina-curso?populate[lista_cursos][populate]=*',
  voluntarias: '/api/voluntarias?pagination[pageSize]=200&populate[foto]=true',
  noticias: '/api/noticias?populate=*&sort=data_postagem:desc',
  materias: '/api/materias?populate[inscricoes][populate]=*&populate[materiais][populate]=*',
}

export const noticiaEndpoint = (id) => `/api/noticias/${id}?populate=*`
