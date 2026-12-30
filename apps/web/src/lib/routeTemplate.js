/**
 * routeTemplate(pathname) → string
 *
 * ST-310: the route pattern a page belongs to, for the real-user Web Vitals beacon. A detail
 * page reports its namespace with ":slug" ("/articles/:slug"), never its own slug, so a beacon
 * carries no record of which piece someone read. Built from the route registry, so a new
 * namespace or platform page is picked up without editing this file.
 */
import {
  TYPE_NAMESPACES,
  TAXONOMY_NAMESPACES,
  PLATFORM_ROUTES,
  ARCHIVE_PATHS,
  TAXONOMY_BASE_PATHS,
  GLOSSARY_ROUTES,
  SERIES_ROUTES,
} from './routes.js'

const FIXED_PATHS = new Set([
  '/',
  ...ARCHIVE_PATHS,
  ...TAXONOMY_BASE_PATHS,
  ...Object.values(PLATFORM_ROUTES),
  GLOSSARY_ROUTES.root,
  SERIES_ROUTES.root,
])

const DETAIL_NAMESPACES = new Set([
  ...Object.values(TYPE_NAMESPACES),
  ...Object.values(TAXONOMY_NAMESPACES),
])

export function routeTemplate(pathname) {
  const path = typeof pathname === 'string' && pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/'
  if (FIXED_PATHS.has(path)) return path
  const segments = path.split('/').filter(Boolean)
  const parent = segments.slice(0, -1).join('/')
  if (DETAIL_NAMESPACES.has(parent)) return `/${parent}/:slug`
  if (segments.length === 1) return '/:slug'
  return '/:other'
}
