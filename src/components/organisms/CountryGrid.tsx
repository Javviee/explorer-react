import type { JSX } from 'react'
import type { Country } from '../../types/country'
import { CountryCard } from '../molecules/CountryCard'

interface CountryGridProps {
  countries: Country[]
  onSelect: (code: string) => void
}

// Con 4 columnas (xl) la primera fila son 4 tarjetas: esas banderas cargan de inmediato.
const INITIALLY_VISIBLE_CARDS = 4

export function CountryGrid({ countries, onSelect }: CountryGridProps): JSX.Element {
  return (
    <section
      aria-label="Listado de países"
      className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {countries.map(
        (country: Country, index: number): JSX.Element => (
          <CountryCard
            key={country.codes.alpha_2 || country.names.common}
            country={country}
            onSelect={onSelect}
            isInitiallyVisible={index < INITIALLY_VISIBLE_CARDS}
          />
        ),
      )}
    </section>
  )
}
