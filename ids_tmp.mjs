import { build } from "esbuild";
await build({ entryPoints: ["/tmp/ids_entry.ts"], bundle: true, outfile: "/tmp/ids_out.mjs", format: "esm", platform: "node", logLevel: "error" });
