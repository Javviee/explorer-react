import type { JSX } from 'react'
import { SiteHeader } from './components/organisms/SiteHeader'
import { AppRoutes } from './routes/AppRoutes'

// App define la estructura común (cabecera y pie) y qué página se muestra en cada ruta.
export default function App(): JSX.Element {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <AppRoutes />

      <footer
        id="acerca-de"
        className="bg-secondary px-md py-lg text-center text-sm text-white"
      >
        <h2 className="font-display text-xl">Acerca de</h2>
        <p className="mx-auto mt-xs max-w-2xl">
          Explorer App es un proyecto académico para explorar información básica de países, migrado de
          Vanilla TypeScript a React. Datos de demostración basados en REST Countries.
        </p>
        <p className="mt-sm">Explorer App — Javier Barahona</p>
      </footer>
    </div>
  )
}
