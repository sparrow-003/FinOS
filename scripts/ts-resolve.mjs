// Resolver hook so node can run the app's TS modules directly: the source uses
// bundler-style extensionless relative imports ("./banking/token-store"), which
// node's ESM resolver rejects. Appends .ts / index.ts when that's what exists.
export async function resolve(specifier, context, next) {
  if (specifier.startsWith(".") && !/\.(m|c)?(j|t)s$/.test(specifier)) {
    for (const suffix of [".ts", "/index.ts"]) {
      try {
        return await next(specifier + suffix, context);
      } catch {
        /* try the next shape */
      }
    }
  }
  return next(specifier, context);
}
