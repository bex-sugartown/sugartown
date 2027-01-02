import esbuild from 'esbuild';
import cssModulesPlugin from 'esbuild-css-modules-plugin';

// Build the DS package with esbuild directly rather than tsup. tsup's built-in
// CSS handling intercepts *.module.css imports and hands the JS an empty {},
// so styles.button is undefined and components render unstyled. Driving esbuild
// ourselves lets the CSS-Modules plugin (Lightning CSS) be the only CSS handler:
// it emits scoped class names in dist/index.css plus a matching name map as the
// module's default export. `packages: 'external'` keeps react, lucide, prismjs
// etc. out of the bundle (same as tsup's dependency externalisation).
//
// Type declarations are not emitted by this script; the package's `build` script
// chains `tsc -p tsconfig.json --emitDeclarationOnly` after it, which regenerates
// the full dist/*.d.ts tree. Run that too if you invoke build.mjs directly.

const shared = {
  entryPoints: ['src/index.ts'],
  bundle: true,
  packages: 'external',
  jsx: 'automatic',
  sourcemap: false,
  plugins: [cssModulesPlugin({ force: true, inject: false })],
  logLevel: 'info',
};

// The ESM build splits code, so a dynamic import() in src (CodeBlock's prism.ts) stays its own file
// that an app downloads on demand (#678). CJS cannot split: there it loads on first use.
const esm = {
  ...shared,
  format: 'esm',
  splitting: true,
  outdir: 'dist',
  outbase: 'src',
  outExtension: { '.js': '.mjs' },
  chunkNames: 'chunks/[name]',
};

const watch = process.argv.includes('--watch');

if (watch) {
  const ctxEsm = await esbuild.context(esm);
  const ctxCjs = await esbuild.context({ ...shared, format: 'cjs', outfile: 'dist/index.js' });
  await Promise.all([ctxEsm.watch(), ctxCjs.watch()]);
  console.log('watching…');
} else {
  await esbuild.build(esm);
  await esbuild.build({ ...shared, format: 'cjs', outfile: 'dist/index.js' });
}
