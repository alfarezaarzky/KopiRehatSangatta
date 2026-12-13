export const dataKeys = {
  all: ['kopi-rehat'] as const,
  menu: () => [...dataKeys.all, 'menu'] as const,
  menuByIds: (ids: string[]) => [...dataKeys.all, 'menu', 'ids', ids] as const,
  articles: (all?: boolean) => [...dataKeys.all, 'articles', all ? 'all' : 'published'] as const,
  articleBySlug: (slug: string) => [...dataKeys.all, 'articles', 'slug', slug] as const,
  gallery: (all?: boolean) => [...dataKeys.all, 'gallery', all ? 'all' : 'published'] as const,
  reviews: (all?: boolean) => [...dataKeys.all, 'reviews', all ? 'all' : 'published'] as const,
  settings: () => [...dataKeys.all, 'settings'] as const,
}
