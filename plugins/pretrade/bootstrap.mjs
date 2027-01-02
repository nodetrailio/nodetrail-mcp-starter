// Registers loader.mjs. Run TypeScript sources from this repo with:
//   node --import ./bootstrap.mjs <script.mjs>
// (Node 22.6+ for built-in type stripping, or use tsx / a bundler instead.)
import { register } from "node:module";

register("./loader.mjs", import.meta.url);
