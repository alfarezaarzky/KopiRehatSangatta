import { useQuery } from '@tanstack/react-query'
import { getBackend } from '../lib/backend'
import { dataKeys } from '../lib/queryKeys'

export function useMenu() {
  return useQuery({
    queryKey: dataKeys.menu(),
    queryFn: () => getBackend().listMenu(),
  })
}

export function useArticles(all = false) {
  return useQuery({
    queryKey: dataKeys.articles(all),
    queryFn: () => getBackend().listArticles(all),
  })
}

export function useArticleBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: dataKeys.articleBySlug(slug ?? ''),
    queryFn: async () => {
      if (!slug) return null
      return getBackend().getArticleBySlug(slug)
    },
    enabled: Boolean(slug),
  })
}

export function useGallery(all = false) {
  return useQuery({
    queryKey: dataKeys.gallery(all),
    queryFn: () => getBackend().listGallery(all),
  })
}

export function useReviews(all = false) {
  return useQuery({
    queryKey: dataKeys.reviews(all),
    queryFn: () => getBackend().listReviews(all),
  })
}

export function useSettings() {
  return useQuery({
    queryKey: dataKeys.settings(),
    queryFn: () => getBackend().getSettings(),
  })
}
