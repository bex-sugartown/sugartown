// Static prototype behaviour: theme from the parent page, phone drawer, strip position, inert links.
const setTheme = (t) => document.documentElement.setAttribute('data-theme', t)
setTheme(location.hash === '#dark' ? 'dark-pink-moon' : 'light-pink-moon')
addEventListener('message', (e) => { if (/pink-moon$/.test(e.data)) setTheme(e.data) })
const drawer = document.getElementById('specDrawer')
const place = () => { const h = document.querySelector('header'); if (h) document.querySelectorAll('[class*="_strip_"]').forEach((s) => { s.style.top = Math.max(0, Math.round(h.getBoundingClientRect().bottom)) + 'px' }) }
addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); place()
addEventListener('click', (e) => {
  if (e.target.closest('[aria-label="Open Platform"]') && drawer) { drawer.hidden = false; return }
  if (drawer && !drawer.hidden && (e.target.closest('[aria-label*="Close"]') || e.target.closest('#specDrawer a') || !e.target.closest('#specDrawer [role="dialog"]'))) drawer.hidden = true
  const a = e.target.closest('a'); if (!a) return
  e.preventDefault()
  const to = { '/platform/releases': 'frame-list.html', '/platform/governance': 'frame-governance.html' }[new URL(a.href, location.href).pathname]
  const dark = document.documentElement.getAttribute('data-theme').startsWith('dark') ? '#dark' : ''
  if (to) location.href = to + dark
  else if (/release-note-v0-45-0$/.test(a.href)) location.href = 'frame-detail.html' + dark
  else if (a.hash) document.getElementById(a.hash.slice(1))?.scrollIntoView()
})
