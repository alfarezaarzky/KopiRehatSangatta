import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getBackend } from '../lib/backend'
import { dataKeys } from '../lib/queryKeys'

/**
 * Berlangganan perubahan data (menu/artikel/galeri/ulasan). Setiap event
 * memicu invalidasi cache sehingga tampilan publik ikut berubah tanpa
 * memuat ulang halaman.
 */
export function useRealtime(): void {
  const queryClient = useQueryClient()

  useEffect(() => {
    const backend = getBackend()
    const unsubscribe = backend.subscribe(() => {
      void queryClient.invalidateQueries({ queryKey: dataKeys.all })
    })
    return unsubscribe
  }, [queryClient])
}
