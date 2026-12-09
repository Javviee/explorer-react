# Explorer React

**Explorer App** en React: una aplicación para explorar información de países. Permite buscar por nombre, filtrar por región, abrir el detalle de cada país y navegar entre países fronterizos, con diseño adaptable y modo oscuro automático.

Es la migración a React de la versión Vanilla TypeScript, que se conserva como referencia: [Explorer-APP---DWA](https://github.com/Javviee/Explorer-APP---DWA) (rama `LAB-2`).

- **Aplicación publicada:** https://explorer-react-delta.vercel.app/
- **Repositorio:** https://github.com/Javviee/explorer-react

## Funcionalidades

- **Listado** de países en tarjetas (bandera, nombre, capital, región y población): 4 por fila en pantallas amplias y una columna en móvil. Sin filtros se muestran 8 países destacados.
- **Búsqueda por nombre** con *debounce* de 300 ms y **filtro por región**, que funcionan por separado y combinados. Contador de resultados y botón «Limpiar filtros».
- **Estados de interfaz:** tarjetas *skeleton* durante la carga, mensaje de error con botón «Reintentar» y mensaje cuando no hay resultados.
- **Detalle de país** en `/country/:code`: bandera, nombre nativo, población, región, subregión, capital, dominio, moneda, idiomas y países fronterizos. Los campos que faltan muestran «No disponible».
- **Navegación sin recargar** con React Router: de la tarjeta al detalle, entre países fronterizos y de regreso al listado. Las URL directas funcionan, y una ruta o un código inexistente muestran un mensaje comprensible.
- **Menú adaptable:** navegación de escritorio y menú móvil con `aria-expanded`, cierre con Escape y al cruzar el breakpoint.
- **Modo oscuro** automático según la preferencia del sistema.

## Stack

- [React 18](https://react.dev/) y [TypeScript](https://www.typescriptlang.org/)
- [React Router v6](https://reactrouter.com/)
- [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`), con *design tokens* en `@theme` y Container Queries
- [pnpm](https://pnpm.io/) y ESLint
- Despliegue en [Vercel](https://vercel.com/) (`vercel.json` redirige las rutas de la SPA a `index.html`)

Los países se leen del archivo local `public/data/countries.json` (254 territorios, con el formato de REST Countries); no se usa ninguna API externa ni clave.

## Requisitos

- Node.js 22.12 o posterior
- pnpm

## Cómo ejecutar el proyecto

```bash
git clone https://github.com/Javviee/explorer-react.git
cd explorer-react
pnpm install
pnpm run dev
```

Abre la URL que muestre la terminal (por defecto `http://localhost:5173`).

Otros comandos:

```bash
pnpm run build     # comprueba los tipos y compila para producción (carpeta dist/)
pnpm run preview   # sirve la versión compilada
pnpm run lint      # revisa el código con ESLint
```

## Capturas

Listado, con la búsqueda `el` combinada con la región América ("Mostrando 5 de 254 países"):

![Listado con búsqueda y filtro combinados](docs/captura-s29.png)

Detalle de un país en escritorio (`/country/AF`):

![Detalle de Afghanistan en escritorio](docs/captura-s33-escritorio.png)

Detalle de un país en móvil:

![Detalle de Afghanistan en móvil](docs/captura-s33-movil.png)

Navegación a un país fronterizo: el enlace **IRN** lleva a `/country/IR` sin recargar la página.

![Frontera IRN en el detalle de Afghanistan](docs/captura-s33-frontera.png)

## Organización del código

### Componentes (Atomic Design)

| Nivel | Componente | Responsabilidad |
|---|---|---|
| Átomo | `Badge` | Muestra la región (con su etiqueta en español). |
| Átomo | `Flag` | Muestra una bandera y usa `placeholder.webp` si falla o no hay URL. |
| Molécula | `CountryCard` | Tarjeta de un país: `Flag`, `Badge`, datos y enlace «Ver más» al detalle. |
| Molécula | `SearchBar` | Campo de búsqueda controlado (`value` y `onChange`). |
| Molécula | `RegionFilter` | Selector de región controlado; las opciones llegan por props. |
| Organismo | `CountryGrid` | Recorre un `Country[]` y crea una tarjeta por país. |
| Organismo | `Header` | Título y controles de búsqueda y filtro; transmite props sin estado propio. |
| Organismo | `SiteHeader` | Barra superior con navegación y menú móvil (estado local `isMenuOpen`). |
| Organismo | `RouteLoading` | Mensaje «Cargando página…» que se muestra mientras llega el código de una ruta (fallback de `Suspense`). |
| Organismo | `CountryStates` | `LoadingState` (skeleton), `ErrorState` (Reintentar) y `EmptyState`. |

### Hooks

| Hook | Responsabilidad |
|---|---|
| `useCountries()` | Carga el catálogo: devuelve `state` (`loading`, `success` o `error`) y `retry`. Cancela la solicitud pendiente con `AbortController`. |
| `useSearch(countries)` | Guarda `query` y `region`, aplica el debounce de 300 ms y deriva las regiones y los países visibles. No hace `fetch`: recibe los países. |
| `useCountryDetail(code)` | Consulta un país por código cuando cambia la ruta, con estados de carga y error, reintento y descarte de respuestas obsoletas. |

### Rutas

Las tres páginas se cargan con `React.lazy` y `Suspense` (`src/routes/AppRoutes.tsx`): cada una es un archivo aparte que el navegador descarga la primera vez que se visita su ruta.

| Ruta | Página |
|---|---|
| `/` | `HomePage`: listado, búsqueda y filtro. |
| `/country/:code` | `CountryDetailPage`: detalle del país (`useParams` y `useCountryDetail`). |
| `*` | `NotFoundPage`: dirección inexistente. |

Flujo de datos: `countries.json` → `useCountries()` → `useSearch()` → `HomePage` → `CountryGrid`. El estado de búsqueda vive en `useSearch` (dentro de `HomePage`); los controles hijos lo actualizan con callbacks.

### Estructura de carpetas

```
explorer-react/
├── index.html
├── vercel.json                Redirige las rutas de la SPA a index.html
├── public/
│   ├── data/countries.json    Catálogo local de países
│   ├── favicon.svg
│   └── placeholder.webp       Imagen de respaldo si una bandera no carga
└── src/
    ├── main.tsx               Monta React con BrowserRouter
    ├── App.tsx                Cabecera y pie comunes; delega las rutas en AppRoutes
    ├── index.css              Tailwind + design tokens (@theme) + tipografía fluida
    ├── api/countries.ts       fetchCountries y fetchCountryByCode (fetch tipado y validado)
    ├── components/            atoms/, molecules/ y organisms/
    ├── hooks/                 useCountries, useSearch y useCountryDetail
    ├── routes/AppRoutes.tsx   Rutas con carga diferida (lazy + Suspense)
    ├── pages/                 HomePage, CountryDetailPage y NotFoundPage
    ├── types/                 Country y CountryDetail
    └── utils/                 filter, format, regions, country-codes y app-state
```

## Migración de Vanilla TypeScript a React

**Reutilizado sin cambios**
- Las funciones `formatPopulation`, `getCapital` y `getFlagDescription` (`src/utils/format.ts`), que no dependen del DOM. Su código es el mismo.
- Los *design tokens* de color, espaciado y tipografía (`@theme`), la tipografía fluida con `clamp()` y las Container Queries de la tarjeta. En React se añadieron los tokens del modo oscuro.
- `public/placeholder.webp` como imagen de respaldo de las banderas.

**Adaptado**
- La interface `Country`: ahora usa `flag.url_svg` (campo del JSON local) en lugar de `url_png` y se quitó `emoji`. Además existe `CountryDetail` con los campos opcionales del detalle.
- El módulo de datos (`api/countries.ts`): la versión Vanilla consultaba la API REST Countries con paginación y clave. La versión React lee un JSON local, comprueba `response.ok` y **valida** la estructura antes de usarla.
- El *debounce* y el filtrado: en Vanilla eran utilidades (`debounce.ts`, `filters.ts`); en React son `useSearch` (con `useEffect`) y `filterCountries`.
- Los estados de carga, error y vacío: pasaron de cadenas HTML a los componentes de `CountryStates`.
- La navegación: el *hash routing* manual (`hashchange`) se sustituyó por React Router con `/` y `/country/:code`. Al usar rutas reales, el alojamiento necesita el *rewrite* de `vercel.json`.

**No reutilizado**
- `escapeHtml` y los renderers que devuelven cadenas HTML: JSX escapa el contenido y los componentes reemplazan a los renderers.

## Refactor y calidad

- **Hooks:** la carga y la búsqueda salieron de `App.tsx` a `useCountries` y `useSearch`; la consulta del detalle vive en `useCountryDetail`. `App.tsx` solo compone la estructura y las rutas.
- **Regiones en un solo lugar:** el mapa de etiquetas en español estaba solo en `RegionFilter`, y la tarjeta y el detalle mostraban «Americas». Ahora está en `src/utils/regions.ts` (`getRegionLabel`) y lo usan el selector, la tarjeta y el detalle.
- **Limpieza:** se eliminaron los datos de demostración, el `console.log` temporal y los `export` de tipos sin uso. No hay `any` ni supresiones de ESLint, y `pnpm run build` y `pnpm run lint` pasan sin errores.

## Medición con Lighthouse

Medición inicial de referencia sobre la aplicación publicada.

| Dato | Valor |
|---|---|
| URL | https://explorer-react-delta.vercel.app/ |
| Fecha | 23 de noviembre de 2026 |
| Modo | Navegación (carga de página), dispositivo móvil, Chrome DevTools |
| Performance | **95** |
| Accessibility | **100** |
| Best Practices | **100** |

Métricas: First Contentful Paint 1.6 s, Largest Contentful Paint 2.9 s, Total Blocking Time 0 ms, Cumulative Layout Shift 0.001 y Speed Index 1.6 s.

![Informe de Lighthouse](docs/lighthouse-s35.png)

La métrica más débil es el LCP (2.9 s, en ámbar). Probablemente depende de las banderas de la primera fila, que se cargan desde un dominio externo y con carga diferida (`loading="lazy"`). Esa mejora queda como punto de partida para la siguiente unidad.

## Auditoría de rendimiento

Auditoría con Lighthouse de la aplicación publicada y comprobación de la carga diferida de las páginas.

| Dato | Valor |
|---|---|
| URL | https://explorer-react-delta.vercel.app/ |
| Configuración | Navegación, **Desktop**, categorías Performance, Accessibility, Best Practices y SEO; Chrome 158, Lighthouse 13.5.0 (throttling simulado, sin extensiones) |
| Antes | commit `62def58`, 7 y 8 de diciembre de 2026, **mediana de 3 corridas** |
| Después | commit `f9fb334`, 8 de diciembre de 2026, **1 corrida** |

| Indicador | Antes (mediana de 3) | Después (1 corrida) | Interpretación |
|---|---|---|---|
| Performance /100 | 100 | 100 | Sin cambio: ya estaba en el máximo. |
| Accessibility /100 | 100 | 100 | Sin cambio; el cambio no toca el marcado de las páginas. |
| Best Practices /100 | 100 | 100 | Sin cambio. |
| SEO /100 | 83 | 83 | Sin cambio: lo bajan problemas ajenos a esta modificación (ver hallazgos). |
| FCP | 0.66 s | 0.59 s | Mejora dentro del margen de variación entre corridas. |
| LCP | 0.69 s | 0.59 s | Igual: lo determina el listado de banderas, no el código del detalle. |
| Speed Index | 0.66 s | 0.63 s | Sin diferencia relevante. |
| TBT | 0 ms | 0 ms | Sin cambio. |
| CLS | 0.002 | 0.002 | Sin cambio (ver «Regresión detectada y corregida»). |

Reportes completos: antes [1](docs/lighthouse-antes-1.json), [2](docs/lighthouse-antes-2.json), [3](docs/lighthouse-antes-3.json); después [1](docs/lighthouse-despues-1.json).

### Hallazgos priorizados

1. **`robots.txt` inválido (SEO).** La regla de `vercel.json` redirige todas las rutas a `index.html`, así que `/robots.txt` devuelve HTML y Lighthouse lo lee como un archivo con errores de sintaxis. *Pendiente.*
2. **Sin `meta description` (SEO).** `index.html` no la define. *Pendiente.* Junto con el hallazgo 1 explica el 83.
3. **Recursos que bloquean el renderizado y caché de estáticos.** El CSS y el JS inicial retrasan el primer pintado (ahorro estimado de unos 190 ms) y la caché de recursos estáticos podría ahorrar unos 96 KiB. *Parcialmente atendido:* la carga diferida reduce el JavaScript que se pide al inicio; la caché queda pendiente.

### Modificación aplicada

Las páginas se cargan con `React.lazy` y `import()` dinámico y se envuelven en un `Suspense` cuyo `fallback` es `RouteLoading` ([`AppRoutes.tsx`](src/routes/AppRoutes.tsx)). La cabecera y el pie siguen fuera de `Suspense`. El `fallback` solo cubre la espera del código; la carga de los datos conserva los estados de carga, error y vacío de los hooks.

### Evidencia en Network

Con Disable cache y el filtro JS, en la aplicación publicada:

- **Inicio:** solo se piden `index`, `HomePage` y `regions`; el código del detalle no aparece.

  ![Network en el inicio](docs/network-inicio.png)

- **Primera navegación al detalle:** al pulsar «Ver más» aparece `CountryDetailPage-*.js` (3.1 kB) sin recargar el documento.

  ![Network al abrir el detalle](docs/network-detalle.png)

### Regresión detectada y corregida

La primera versión desplegada obtuvo Performance 93 y CLS 0.157. Al diferir también `HomePage`, el `fallback` era corto y el pie de página se veía arriba; al llegar el listado, el pie bajaba más de mil píxeles y contaba como un salto de diseño. Se corrigió dándole al `fallback` la altura de la pantalla (`min-h-screen`), de modo que el pie queda fuera de la vista durante la espera. Con ese cambio el CLS volvió a 0.002 y Performance a 100. Las cifras de la tabla corresponden a la versión corregida.

### Conclusión

La carga diferida logra lo que se esperaba en el empaquetado: el código de la página de detalle es un archivo aparte (unos 3 kB comprimidos) que solo se descarga al abrir un país. Los puntajes no mejoraron porque el rendimiento ya era 100 y el JavaScript inicial es pequeño; el efecto en los tiempos es menor que su variación entre corridas, por lo que no se afirma una mejora de velocidad. La medición también mostró que diferir la página de inicio puede perjudicar el CLS si el `fallback` no reserva espacio. Quedan pendientes, por orden, el `robots.txt`, la `meta description` y la caché de estáticos.

## Optimización de imágenes

Medición en móvil (Lighthouse, modo Navigation, solo Performance) sobre la página de inicio de https://explorer-react-delta.vercel.app/, antes y después del cambio. Misma URL, perfil y entorno; una corrida por versión (8 de diciembre de 2026).

| Indicador | Antes | Después |
|---|---|---|
| Performance /100 | 93 | **98** |
| FCP | 1.8 s | 1.7 s |
| LCP | 3.1 s | **2.1 s** |
| Speed Index | 2.0 s | 1.7 s |
| TBT | 0 ms | 10 ms |
| CLS | 0 | 0 |

Reportes: [antes](docs/lighthouse-s37-antes.json) y [después](docs/lighthouse-s37-despues.json).

**Elemento LCP.** Era la imagen de la primera tarjeta, `placeholder.png` (Abkhazia no tiene bandera en los datos). Con `loading="lazy"`, el navegador esperaba 848 ms antes de pedirla porque la descubría tarde (solo después de renderizar y leer el JSON).

**Cambios aplicados**

- **Banderas:** `Flag` recibe `isInitiallyVisible`. Las cuatro primeras tarjetas (la primera fila en escritorio) y la bandera del detalle cargan de inmediato; las demás conservan `loading="lazy"`. El espacio ya estaba reservado con `aspect-3/2`, por eso el CLS se mantuvo en 0.
- **Imagen local:** `placeholder.png` (985 bytes) se reemplazó por `placeholder.webp` (682 bytes, 31 % menos, mismas dimensiones de 320×213).
- **Preload:** `index.html` precarga `/placeholder.webp` con `fetchpriority="high"`. Se aplicó porque el LCP es un archivo local de URL conocida que el navegador descubría tarde. Las banderas que vienen de la API no se precargan porque su URL depende del país. Limitación: depende de que la primera tarjeta use el placeholder; si cambiara el orden de los datos, habría que revisarlo.

**Observaciones.** El retraso de carga del recurso LCP bajó de 848 ms a 42 ms y Lighthouse dejó de marcar fallos de descubrimiento. Quedó en 2.1 s sobre todo por el tiempo de descarga y de renderizado del elemento (unos 400 ms entre ambos), no por el descubrimiento. La corrida de después tiene TBT de 10 ms, una variación mínima. Con una sola corrida por versión, la diferencia de Performance debe leerse con cautela.

## Rendimiento de renderizado

Se midió cuántas instancias de `CountryCard` se renderizan al escribir una letra en el buscador (la letra `a`, con todas las regiones, en `pnpm dev`). Se contó cada ejecución del cuerpo del componente con un contador temporal (ya retirado) y se dividió entre dos por el doble render de `StrictMode`.

| Momento de la interacción | Antes | Después |
|---|---|---|
| Al teclear (aún con los 8 resultados iniciales) | 8 tarjetas | **0 tarjetas** |
| Tras el debounce de 300 ms (216 resultados) | 216 tarjetas | 208 tarjetas |

**Cambios.** `CountryCard` está envuelta en `React.memo`; `handleSelect` en `HomePage` usó `useCallback` (depende de `navigate`) mientras la tarjeta navegaba con un botón; `useSearch` calcula `visibleCountries` con `useMemo` (depende de `countries`, `debouncedQuery` y `region`).

**Resultado.** Mientras se escribe, el estado `query` cambia en cada pulsación y `HomePage` se vuelve a renderizar, pero las 8 tarjetas ya visibles reciben las mismas props y se omiten. Tras el debounce, las 208 tarjetas nuevas se montan porque son nuevas; las 8 que ya estaban y siguen en el resultado se reutilizan.

**Por qué la referencia de `onSelect` importaba.** Con el botón, `handleSelect` era una función que `memo` comparaba como prop: sin `useCallback` sería nueva en cada render y re-renderizaría todas las tarjetas. Después, «Ver más» pasó a ser un `Link` (ver accesibilidad) y la prop desapareció; `memo` sigue evitando renders porque `country` e `isInitiallyVisible` conservan su valor. El filtro se ejecuta solo cuando cambia `debouncedQuery` (o la región o los países), no en cada tecla. Una tarjeta aún puede renderizarse si cambia su `country` o su `isInitiallyVisible` (por ejemplo, al moverse de posición en la lista); `memo` solo evita renders cuyas props no cambiaron.

## Accesibilidad

Revisión de la aplicación publicada (https://explorer-react-delta.vercel.app/) en la página de inicio y en un detalle (`/country/AF`), con las herramientas WAVE y axe DevTools (axe-core 4.13.0, WCAG 2.1 AA) y con revisión del código y del orden del foco.

| Vista | Herramienta | Antes | Después |
|---|---|---|---|
| Inicio | WAVE | 0 errores, 0 de contraste, 7 alertas, AIM 9.8/10 | 0 errores, 0 de contraste, 7 alertas, AIM 9.8/10 |
| Inicio | axe DevTools | 0 incidencias | 0 incidencias |
| Detalle | WAVE | 0 errores, 0 de contraste, 2 alertas, AIM 10/10 | 0 errores, 0 de contraste, 2 alertas, AIM 10/10 |
| Detalle | axe DevTools | 0 incidencias | 0 incidencias |

Capturas: [WAVE inicio antes](docs/wave-inicio-antes.png) y [después](docs/wave-inicio-despues.png); [axe inicio antes](docs/axe-inicio-antes.png) y [después](docs/axe-inicio-despues.png); [WAVE detalle antes](docs/wave-detalle-antes.png) y [después](docs/wave-detalle-despues.png); [axe detalle antes](docs/axe-detalle-antes.png) y [después](docs/axe-detalle-despues.png). La categoría Accessibility de Lighthouse también obtuvo 100 en todas las mediciones.

**Alertas de WAVE (sin cambios).** Las alertas no son errores: son los textos alternativos largos de las banderas (la descripción viene de la API) y un enlace redundante (el logotipo y «Inicio» apuntan a `/`). Quedan como pendiente.

**Lo que no detectan las herramientas y se corrigió.** Un reporte sin errores solo cubre las reglas que la herramienta ejecuta; la revisión del código encontró estas barreras:

- **«Ver más» era un `<button>` que navegaba** (criterio 4.1.2, nombre, función y valor). Ahora es un `Link` a `/country/:code` con nombre accesible (`aria-label="Ver más información de …"`): se anuncia como enlace, se activa con Enter y puede abrirse en otra pestaña. Los territorios sin código siguen siendo un botón deshabilitado con su nombre accesible.
- **Foco visible en modo oscuro** (criterio 2.4.7). El contorno de color `primary` casi no se distinguía sobre el fondo oscuro; en modo oscuro ahora es blanco en el enlace de la tarjeta, el selector de región, el campo de búsqueda y el botón «Reintentar».

**Ya cumplía.** El campo de búsqueda y el selector de región tienen `<label>` asociada con `htmlFor` e `id`; el botón del menú móvil tiene `aria-label` y `aria-expanded`; el menú se cierra con Escape y devuelve el foco al botón; el contador de resultados usa `aria-live="polite"`; los estados de carga y error usan `role="status"` y `role="alert"`.

**Orden del foco** (comprobado en el navegador): logotipo, enlaces del menú, búsqueda, región y los enlaces «Ver más» de cada tarjeta, en el mismo orden visual.

**Pendientes.** Acortar los textos alternativos largos de las banderas; añadir un enlace «Saltar al contenido»; probar con un lector de pantalla, que no se hizo.

## Pendientes

- **SEO y caché:** servir un `robots.txt` válido, agregar una `meta description` y configurar caché para los recursos estáticos.
- **Rendimiento:** el LCP en móvil es de 2.1 s; queda margen en el tiempo de descarga de las banderas externas (por ejemplo, `preconnect` al dominio de las banderas).
- **Búsqueda al volver al listado:** al regresar desde el detalle, la búsqueda y la región se reinician. Conservarlas exigiría subir el estado o guardarlo en la URL.
- **Territorios sin código:** Abkhazia, Northern Cyprus, Somaliland y South Ossetia no tienen `alpha_2`; su botón «Ver más» está deshabilitado porque no tienen una URL de detalle válida.
- **Subregión en inglés:** la subregión del detalle se muestra como llega en los datos.
- **Apariencia:** comparar con la versión Vanilla (por ejemplo, el ícono de perfil del encabezado, que no se migró) y revisar el contraste del foco en modo oscuro.
- **Pruebas:** la verificación fue manual; no hay pruebas automatizadas.
