import type { StorybookConfig } from '@storybook/react-vite';
import { createRequire } from 'module';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const mocks = resolve(__dirname, './mocks');

// Pin React to apps/web's copy so every workspace package in the preview shares one
// React instance. apps/storybook also depends on React 19 (#237): this alias alone did not stop 18.3.1 being served.
const webRequire = createRequire(resolve(__dirname, '../../../apps/web/package.json'));
const reactRoot      = dirname(webRequire.resolve('react/package.json'));
const reactDomRoot   = dirname(webRequire.resolve('react-dom/package.json'));
const reactRouterRoot = dirname(webRequire.resolve('react-router-dom/package.json'));

const config: StorybookConfig = {
  stories: [
    '../../../packages/design-system/src/**/*.stories.@(js|jsx|ts|tsx)',
    '../../../apps/web/src/design-system/**/*.stories.@(js|jsx|ts|tsx)',
    '../../../apps/web/src/components/**/*.stories.@(js|jsx|ts|tsx)',
    './stories/**/*.stories.@(js|jsx|ts|tsx)',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  viteFinal: async (viteConfig) => {
    // Web components use automatic JSX runtime (no `import React`).
    // include scoped to JS/TS only — MDX files are handled by the addon-docs
    // MDX plugin before esbuild runs; applying the JSX transform to .mdx causes
    // esbuild to fail on MDX-specific syntax.
    viteConfig.esbuild = {
      ...viteConfig.esbuild,
      jsx: 'automatic',
      jsxImportSource: 'react',
      include: /\.[jt]sx?$/,
    };

    // Force single React copy — prevents context mismatch between
    // @portabletext/react and Storybook's own React instance.
    // Both dedupe (hints) and alias (hard pins) are needed: dedupe alone
    // fails on cold builds because Vite may still resolve multiple copies
    // from different workspace packages before deduplication kicks in.
    viteConfig.resolve = viteConfig.resolve || {};
    viteConfig.resolve.dedupe = [
      ...(viteConfig.resolve.dedupe || []),
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-router-dom',
      // #50 Phase 1: stories import `storybook/test` from the design-system and web packages,
      // which install their own copy (React 19 peer set). A second copy breaks play functions
      // ("Illegal invocation"), so every import resolves to this app's one copy.
      'storybook',
    ];
    viteConfig.resolve.alias = {
      ...((viteConfig.resolve.alias as Record<string, string>) || {}),
      'react': reactRoot,
      'react-dom': reactDomRoot,
      'react-router-dom': reactRouterRoot,
    };

    // Mock sanity.js and contentState.js for web component stories.
    // Checks both the bare import string (e.g. '../lib/sanity') AND the resolved
    // absolute path (e.g. './sanity' imported from within lib/ — useSanityDoc.js
    // uses this form and was previously escaping the mock, causing createClient
    // to be called without a projectId during Chromatic story extraction).
    viteConfig.plugins = viteConfig.plugins || [];
    viteConfig.plugins.push({
      name: 'storybook-mock-sanity',
      enforce: 'pre',
      resolveId(source, importer) {
        const isSanity = (s: string) =>
          s.endsWith('/lib/sanity') || s.endsWith('/lib/sanity.js');
        const isContentState = (s: string) =>
          s.endsWith('/lib/contentState') || s.endsWith('/lib/contentState.js');
        const isStats = (s: string) =>
          s.endsWith('/generated/stats.json');

        if (isSanity(source)) return resolve(mocks, 'sanity.js');
        if (isContentState(source)) return resolve(mocks, 'contentState.js');
        if (isStats(source)) return resolve(mocks, 'stats.json');

        // Catch relative imports (e.g. './sanity' from lib/useSanityDoc.js)
        if (importer) {
          const abs = resolve(dirname(importer), source);
          if (isSanity(abs)) return resolve(mocks, 'sanity.js');
          if (isContentState(abs)) return resolve(mocks, 'contentState.js');
          if (isStats(abs)) return resolve(mocks, 'stats.json');
        }
        return null;
      },
    });

    // Freeze build-time globals to stable values in Storybook so Footer stories
    // don't produce a Chromatic diff on every build (BUILD_DATE changes daily;
    // APP_VERSION changes on every mini-release/release version bump — see
    // CLAUDE.md "Storybook — build-time globals must be frozen").
    viteConfig.define = {
      ...viteConfig.define,
      __BUILD_DATE__: JSON.stringify('2026-01-01'),
      __APP_VERSION__: JSON.stringify('0.0.0-storybook'),
    };

    return viteConfig;
  },
};

export default config;
