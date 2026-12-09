import type { JSX, SyntheticEvent } from 'react'

interface FlagProps {
  src: string
  alt: string
  // Sustituye el estilo de tarjeta cuando la bandera se usa en otro contexto (por ejemplo, el detalle).
  className?: string
  // Las banderas visibles al abrir la página cargan de inmediato; el resto espera con loading="lazy".
  isInitiallyVisible?: boolean
}

const FALLBACK_URL = `${import.meta.env.BASE_URL}placeholder.webp`

function handleFlagError(event: SyntheticEvent<HTMLImageElement>): void {
  const image = event.currentTarget

  // Evita volver a asignar el respaldo si este también falla.
  if (image.src === new URL(FALLBACK_URL, window.location.href).href) return
  image.src = FALLBACK_URL
}

const CARD_CLASS_NAME =
  'aspect-3/2 w-full shrink-0 bg-background object-cover transition-transform duration-300 group-hover:scale-105 @min-[20rem]:aspect-auto @min-[20rem]:w-2/5 dark:bg-background-dark'

export function Flag({ src, alt, className = CARD_CLASS_NAME, isInitiallyVisible = false }: FlagProps): JSX.Element {
  return (
    <img
      src={src || FALLBACK_URL}
      alt={alt}
      loading={isInitiallyVisible ? 'eager' : 'lazy'}
      onError={handleFlagError}
      className={className}
    />
  )
}
