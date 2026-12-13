import { Suspense, lazy } from 'react'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { PageLoading } from '../components/EmptyState'
import { AppLayout } from './AppLayout'
import { HomePage } from '../features/public-site/HomePage'
import { NotFoundPage } from '../features/not-found/NotFoundPage'
import { MenuPage } from '../features/katalog/MenuPage'
import { GaleriPage } from '../features/galeri/GaleriPage'
import { ArtikelPage } from '../features/artikel/ArtikelPage'
import { KontakPage } from '../features/kontak/KontakPage'

const AdminPage = lazy(() =>
  import('../features/admin/AdminPage').then((module) => ({
    default: module.AdminPage,
  })),
)

const ArticleDetailPage = lazy(() =>
  import('../features/artikel/ArticleDetailPage').then((module) => ({
    default: module.ArticleDetailPage,
  })),
)

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'menu', element: <MenuPage /> },
      { path: 'galeri', element: <GaleriPage /> },
      { path: 'artikel', element: <ArtikelPage /> },
      {
        path: 'artikel/:slug',
        element: (
          <Suspense fallback={<PageLoading label="Memuat artikel…" />}>
            <ArticleDetailPage />
          </Suspense>
        ),
      },
      { path: 'kontak', element: <KontakPage /> },
      {
        path: 'admin',
        element: (
          <Suspense fallback={<PageLoading label="Memuat panel pengelola…" />}>
            <AdminPage />
          </Suspense>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
