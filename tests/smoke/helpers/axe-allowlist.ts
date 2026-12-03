// Known axe violations, each tied to an open issue. An entry with no issue
// number fails the gate (see helpers/axe.ts). Remove an entry when its issue
// closes; do not widen this list to make a run pass (ST-159).
// The theme an entry was recorded in. An entry hides a violation only in its own
// theme, so a light entry cannot hide the same rule on the same route in dark (ST-166).
export type Theme = 'light' | 'dark'

export type AxeAllowEntry = {
  rule: string
  route: string
  theme: Theme
  date: string // ISO date the violation was recorded
  issue: string // "#123"
  // The most nodes the allowlisted violation may have. A rule and route alone would
  // hide a new failing node of the same rule, which is how #172 stayed hidden behind #163.
  maxNodes: number
}

export const AXE_ALLOWLIST: AxeAllowEntry[] = [
  // /platform/governance, recorded 2026-11-26 when #189 added it.
  // #272: the roadmap scroll region is not keyboard focusable (1 node, both themes).
  { rule: 'scrollable-region-focusable', route: '/platform/governance', theme: 'light', date: '2026-11-26', issue: '#272', maxNodes: 1 },
  { rule: 'scrollable-region-focusable', route: '/platform/governance', theme: 'dark', date: '2026-11-26', issue: '#272', maxNodes: 1 },
]
