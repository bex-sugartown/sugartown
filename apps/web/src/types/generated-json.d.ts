// Every JSON file the app imports is generated (stats.json by CI, content-models.json by the build), so its
// contents, and any type read from them, change without a code change. Untyped here on purpose: tsconfig.json
// sets resolveJsonModule off so a stats refresh can never fail the type check (#503).
declare module '*.json' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped on purpose, see above
  const value: any
  export default value
}
