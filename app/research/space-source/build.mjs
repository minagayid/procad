import {build} from "esbuild";
import {execFileSync} from "node:child_process";
import {copyFile, mkdir} from "node:fs/promises";
import {fileURLToPath} from "node:url";

const directory = new URL("./", import.meta.url);
await mkdir(new URL("assets/", directory), {recursive: true});
execFileSync(process.env.RUSTC || "rustc", ["--edition", "2021", "--target", "wasm32-unknown-unknown", "--crate-type", "cdylib", "-C", "opt-level=s", "-C", "panic=abort", "-C", "strip=symbols", "rust/mesh_guard.rs", "-o", "assets/mesh-guard.wasm"], {cwd:fileURLToPath(directory), stdio:"inherit"});
execFileSync(process.env.RUSTC || "rustc", ["--edition", "2021", "--target", "wasm32-unknown-unknown", "--crate-type", "cdylib", "-C", "opt-level=s", "-C", "panic=abort", "-C", "strip=symbols", "rust/surface_rebuild.rs", "-o", "assets/surface-rebuild.wasm"], {cwd:fileURLToPath(directory), stdio:"inherit"});
await build({
  absWorkingDir: fileURLToPath(directory),
  entryPoints: {procad: "app.js"},
  outdir: "assets",
  chunkNames: "chunks/[name]-[hash]",
  bundle: true,
  format: "esm",
  splitting: true,
  minify: true,
  target: "es2022",
  legalComments: "linked"
});
await mkdir(new URL("ort/", directory), {recursive: true});
for (const filename of ["ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"]) {
  await copyFile(new URL("node_modules/onnxruntime-web/dist/" + filename, directory), new URL("ort/" + filename, directory));
}
