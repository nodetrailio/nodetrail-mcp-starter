// Resolve hook for running this repo's TypeScript sources with plain Node.
// The shared core is imported with ".js" specifiers (the convention the
// plugin pack uses for tsx and bundlers). When the ".js" file does not exist
// but the ".ts" source does, resolve to the source so Node's built-in type
// stripping can run it. Used by the tests and the trading-bot example:
//   node --import ./plugins/pretrade/bootstrap.mjs <script>
// or from this folder:  node --import ./bootstrap.mjs <script>
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

export async function resolve(specifier, context, next) {
  if ((specifier.startsWith("./") || specifier.startsWith("../")) && specifier.endsWith(".js")) {
    try {
      return await next(specifier, context);
    } catch (err) {
      const tsUrl = new URL(specifier.slice(0, -3) + ".ts", context.parentURL);
      if (existsSync(fileURLToPath(tsUrl))) {
        return { url: tsUrl.href, shortCircuit: true };
      }
      throw err;
    }
  }
  return next(specifier, context);
}
