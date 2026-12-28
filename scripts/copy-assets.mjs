// Files that the browser loads by address and that must match the installed package versions.
import { cp, mkdir } from "node:fs/promises";

const copies = [
  ["node_modules/maplibre-gl/dist", "public/maplibre", ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]],
  ["node_modules/three/examples/jsm/libs/draco/gltf", "public/draco", ["draco_decoder.wasm", "draco_wasm_wrapper.js"]],
];
for (const [from, to, files] of copies) {
  await mkdir(to, { recursive: true });
  await Promise.all(files.map((file) => cp(`${from}/${file}`, `${to}/${file}`)));
}
