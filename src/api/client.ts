import createClient from 'openapi-fetch'

import type { paths } from './types'

/**
 * Typed fetch client for the DataRaum engine REST surface.
 *
 * Same-origin in dev (Vite proxies /api/* → http://localhost:8000); the
 * cockpit container's reverse proxy serves the same shape in production.
 * The base URL is left empty so the browser uses the page's origin and
 * the proxy/reverse-proxy does the routing.
 *
 * Types are regenerated from dataraum-api via `pnpm sync-contracts`; this
 * file consumes whatever is in `./types`.
 */
export const apiClient = createClient<paths>({ baseUrl: '' })
