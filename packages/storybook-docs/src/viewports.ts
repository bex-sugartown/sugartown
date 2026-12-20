/**
 * One list of viewports for Storybook (#373 S2). The toolbar options in `.storybook/preview.ts` and the
 * Chromatic capture widths a story asks for both come from here, so the two cannot drift.
 *
 * Add a width here, then use it two ways:
 *   globals: { viewport: { value: 'mobile375' } }                  // what Storybook previews
 *   parameters: { chromatic: { viewports: [captureWidth('mobile375')] } }   // what Chromatic captures
 *
 * Every extra capture width adds snapshots; the budget stays at 100 per build (#353, `audit:snapshots`).
 */
export const VIEWPORTS = {
  mobile375: { name: 'Mobile (375px)', styles: { width: '375px', height: '812px' }, type: 'mobile' as const },
  mobile: { name: 'Mobile (≤520px)', styles: { width: '390px', height: '844px' }, type: 'mobile' as const },
  tablet: { name: 'Tablet (≤768px)', styles: { width: '768px', height: '1024px' }, type: 'tablet' as const },
  desktop: { name: 'Desktop (≤1024px)', styles: { width: '1024px', height: '768px' }, type: 'desktop' as const },
  wide: { name: 'Wide (1280px)', styles: { width: '1280px', height: '900px' }, type: 'desktop' as const },
};

export type ViewportKey = keyof typeof VIEWPORTS;

/** The pixel width of a named viewport, for `chromatic.viewports`. */
export const captureWidth = (key: ViewportKey): number => parseInt(VIEWPORTS[key].styles.width, 10);
