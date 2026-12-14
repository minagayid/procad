"""Publish only reviewed browser assets. Never edit models, fixtures or auth."""
import hashlib
import json
import os
from pathlib import Path
import re
from huggingface_hub import CommitOperationAdd, HfApi, hf_hub_download

ROOT = Path(__file__).resolve().parent
REPO = "minagayid/procad-tooth-shape-research"
MARKER = "github-release.json"
BASELINE = "b887a43f879c23db122178ac2d637e9984bfaf7c"
LEGACY_SOURCES = ("app.js", "build.mjs", "mesh-guard.mjs", "surface-rebuild.mjs", "rust/mesh_guard.rs", "rust/surface_rebuild.rs")
UI = ("index.html", "style.css", "viewer-language.mjs")
PRE_SCHEDULER_SOURCES = LEGACY_SOURCES + UI
SOURCES = PRE_SCHEDULER_SOURCES + ("render-scheduler.mjs",)
SCHEDULER_MIGRATION_FROM = "8a5042fec6f5a749d63cb88272119d55a37168b1"
INITIAL_UI_REVISION = "b0e88288850dab590f277d3a28f73452d0f3794c"
INITIAL_UI_DIGEST = {
    "index.html": "20cfffacda95ed8a976aacbf637b58a6600b5390e094a1074482c4649a6df908",
    "style.css": "07c0f4d9c34aa39f471f54ca15630f67c0195051b95b36047db4d4a070bfb87b",
}
ASSETS = ("assets/procad.js", "assets/procad.js.LEGAL.txt", "assets/mesh-guard.wasm", "assets/surface-rebuild.wasm")

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def allowed(name):
    return name in SOURCES or name in ASSETS or bool(re.fullmatch(r"assets/chunks/[A-Za-z0-9_-]+\.js(?:\.LEGAL\.txt)?", name))

def publish():
    commit = os.environ["GITHUB_SHA"]
    if not re.fullmatch(r"[0-9a-f]{40}", commit):
        raise RuntimeError("Unpinned GitHub commit")
    token = os.environ["HF_TOKEN"]
    if not token:
        raise RuntimeError("Hugging Face short-lived credential missing")
    api = HfApi(token=token)
    current_info = api.repo_info(REPO, repo_type="space", revision="main")
    current = current_info.sha
    if not current:
        raise RuntimeError("Unable to pin current Space revision")
    def current_path(name):
        return Path(hf_hub_download(REPO, name, repo_type="space", revision=current, token=token))
    if current == BASELINE:
        raise RuntimeError("Restore the previously verified intermediate Space release before migrating UI")
    if current == INITIAL_UI_REVISION:
        if any(digest(current_path(name)) != expected for name, expected in INITIAL_UI_DIGEST.items()):
            raise RuntimeError("The initial Space UI differs from the reviewed baseline")
        expected_sources = LEGACY_SOURCES
    elif current == SCHEDULER_MIGRATION_FROM:
        expected_sources = PRE_SCHEDULER_SOURCES
    else:
        expected_sources = SOURCES
    if current != BASELINE:
        previous = json.loads(current_path(MARKER).read_text())
        declared = previous.get("files", {})
        if (previous.get("owner") != "minagayid/procad" or previous.get("schema") != 1
                or not declared or len(declared) > 35 or not set(expected_sources + ASSETS).issubset(declared)
                or any(not allowed(name) or digest(current_path(name)) != sha for name, sha in declared.items())):
            raise RuntimeError("Space has changes outside the last verified GitHub bundle; stop before overwrite")
    candidates = sorted(set(SOURCES + ASSETS) | {
        f.relative_to(ROOT).as_posix() for f in (ROOT / "assets/chunks").iterdir()
    })
    if (not 6 <= len(candidates) <= 35 or
            any(not allowed(f) or (ROOT/f).is_symlink() or not (ROOT/f).is_file() or
                (ROOT/f).stat().st_size > 1_000_000 for f in candidates)):
        raise RuntimeError("Artifact allowlist rejected the generated bundle")
    marker = json.dumps({"schema": 1, "owner": "minagayid/procad", "commit": commit,
                         "files": {f: digest(ROOT/f) for f in candidates}}, indent=2).encode() + b"\n"
    operations = [CommitOperationAdd(path_in_repo=f, path_or_fileobj=ROOT/f) for f in candidates]
    operations.append(CommitOperationAdd(path_in_repo=MARKER, path_or_fileobj=marker))
    result = api.create_commit(REPO, repo_type="space", revision="main", parent_commit=current,
                               operations=operations, commit_message=f"Publish tested ProCAD viewer from GitHub {commit}")
    print(f"Published GitHub {commit} as Space {result.oid}")

if __name__ == "__main__":
    publish()
