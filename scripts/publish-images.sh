#!/usr/bin/env bash
# Build the production images on this machine and push them to GHCR, so the droplet only pulls
# (it runs out of RAM building them).
#
#   scripts/publish-images.sh            # build + push :latest and :<git-sha>
#   scripts/publish-images.sh --dry-run  # build for amd64 into the local cache, push nothing
#
# One-time login (classic PAT with write:packages):
#   echo "$GHCR_PAT" | docker login ghcr.io -u supermanzer --password-stdin
#
# The Nuxt image bakes API_BASE in at build time, so it is production-specific. Override with
# PROD_API_BASE=... if the public API URL ever changes. (The local .env API_BASE is localhost,
# so it is deliberately NOT used here.)
#
# Always --platform linux/amd64: the droplet is amd64 and an Apple Silicon build is arm64.
set -euo pipefail
cd "$(dirname "$0")/.."

OWNER=supermanzer
REPO_URL=https://github.com/supermanzer/local-recipe-server
PROD_API_BASE="${PROD_API_BASE:-https://recipes.supermanzer.io/api}"
SHA=$(git rev-parse --short HEAD)
[ -z "$(git status --porcelain)" ] || echo "warning: working tree is dirty; :$SHA won't match the pushed image" >&2

MODE=(--push)
[ "${1:-}" = "--dry-run" ] && MODE=()

build() { # <context> <image-name> [extra buildx args...]
  local ctx=$1 name=$2; shift 2
  docker buildx build "$ctx" \
    --platform linux/amd64 \
    --tag "ghcr.io/$OWNER/$name:latest" --tag "ghcr.io/$OWNER/$name:$SHA" \
    --label "org.opencontainers.image.source=$REPO_URL" \
    --label "org.opencontainers.image.revision=$SHA" \
    "$@" ${MODE[@]+"${MODE[@]}"}
}

build ./django2 recipe-django
build ./nuxt    recipe-nuxt --build-arg "API_BASE=$PROD_API_BASE"
echo "done: ghcr.io/$OWNER/recipe-{django,nuxt}:{latest,$SHA} (API_BASE=$PROD_API_BASE)"
