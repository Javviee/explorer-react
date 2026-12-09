import type { JSX } from 'react'

// Se muestra mientras se descarga el código de una página (no mientras se cargan sus datos).
export function RouteLoading(): JSX.Element {
  return (
    <div role="status" aria-live="polite" className="flex min-h-screen flex-1 items-center justify-center p-lg">
      <p className="text-base font-medium text-secondary dark:text-white">Cargando página…</p>
    </div>
  )
}
