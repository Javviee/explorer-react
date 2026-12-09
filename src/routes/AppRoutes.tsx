import { lazy, Suspense } from 'react'
import type { JSX } from 'react'
import { Route, Routes } from 'react-router-dom'
import { RouteLoading } from '../components/organisms/RouteLoading'

// lazy se declara fuera del componente para conservar la identidad de cada página entre renders.
const HomePage = lazy(() => import('../pages/HomePage'))
const CountryDetailPage = lazy(() => import('../pages/CountryDetailPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

// Cada página se descarga como un chunk aparte la primera vez que su ruta se necesita.
export function AppRoutes(): JSX.Element {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/country/:code" element={<CountryDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
