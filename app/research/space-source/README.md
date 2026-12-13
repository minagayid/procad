# ProCAD static research viewer release
Source for the public Hugging Face research viewer, separate from the desktop CAD app. An exact baseline for these browser sources was taken from the Space commit b887a43f879c23db122178ac2d637e9984bfaf7c. The model, bundled ex-vivo research input fixtures and ONNX Runtime binaries remain in the Space; the GitHub publication job never uploads any of those.
 
The Rust/WebAssembly modules reconstruct the mesh from the unchanged model output and guard normalized geometry before rendering and export. A passed guard does not validate patient anatomy, indicate millimetres, produce a CT scan, or establish fitness for treatment or manufacturing. No learned checkpoint changes are implied by this release. The Space must be able to fetch the compiled local WASM asset.
 
For local build and tests use the dependencies in package-lock.json, Rust 1.100.1 with wasm32-unknown-unknown and Node 24. Run npm ci, npm run build and node --test checks/*-check.mjs. The deploy workflow only runs for this subtree on main and uses a scoped, short-lived Hugging Face trusted publisher, does not delete existing files, and rejects stale or unrecognized remote revisions.
