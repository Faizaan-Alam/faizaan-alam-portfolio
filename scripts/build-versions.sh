#!/usr/bin/env bash
# Builds the earlier designs of this site into public/versions/<name>/
# so the Theme menu can switch to them. Run from the project root:
#   npm run build:versions
# Each design is built from its git tag with relative asset paths, and gets
# a small link back to the current design.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'git -C "$ROOT" worktree prune; rm -rf "$WORK"' EXIT

build() {
  local name="$1" ref="$2"
  local src="$WORK/$name"
  local out="$ROOT/public/versions/$name"

  echo "Building $name from $ref"
  git -C "$ROOT" worktree add --detach --force "$src" "$ref" >/dev/null
  ln -s "$ROOT/node_modules" "$src/node_modules"
  rm -rf "$out"
  (cd "$src" && npx vite build --base ./ --outDir "$out" --emptyOutDir --logLevel warn)

  # Images, resume and favicon are shared with the current site at the root.
  find "$out" -mindepth 1 -maxdepth 1 ! -name index.html ! -name assets -exec rm -rf {} +

  # Link back to the current design.
  local back='<a href="../../" style="position:fixed;left:16px;bottom:16px;z-index:9999;padding:10px 16px;border-radius:10px;background:#0e1726;color:#fff;font:600 14px/1.2 system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 24px -10px rgba(0,0,0,.5)">Back to the current design</a>'
  sed -i "s|</body>|${back}</body>|" "$out/index.html"

  git -C "$ROOT" worktree remove --force "$src"
}

build original v1-original
build track v2-track-3d
echo "Done: public/versions/original and public/versions/track"
