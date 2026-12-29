/**
 * registry — the component registry, parsed once for the two pages that show it:
 * the preview in §02 of /platform/design-system, and /platform/design-system/registry (#578).
 */
import registryMd from '../../../../docs/conventions/component-registry.md?raw'
import { parseRegistryMd, componentSections } from './registryParser'

const SECTIONS = parseRegistryMd(registryMd)

export const COVERAGE_KEY_SECTION = SECTIONS.find((s) => s.heading === 'Coverage key')
export const REGISTRY_SECTIONS = componentSections(SECTIONS)
