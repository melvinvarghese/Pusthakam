#!/usr/bin/env bash
set -euo pipefail

if [[ $(uname -s) != Linux ]]; then
  echo 'Run this script on the Ubuntu computer.' >&2
  exit 1
fi
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."

for tool in node npm rustc cargo; do
  if ! command -v "$tool" >/dev/null; then
    echo "Missing $tool. See docs/UBUNTU_INSTALL.md for toolchain setup." >&2
    exit 1
  fi
done
node -e 'const [major, minor] = process.versions.node.split(".").map(Number); if (major < 22 || (major === 22 && minor < 12)) { console.error("Install Node.js 22.12 or newer."); process.exit(1); }'

sudo apt-get update
sudo apt-get install build-essential ca-certificates curl file libayatana-appindicator3-dev \
  librsvg2-dev libssl-dev libwebkit2gtk-4.1-dev libxdo-dev pkg-config wget
npm ci
npm run tauri build -- --bundles deb -- --locked

shopt -s nullglob
packages=(src-tauri/target/release/bundle/deb/*.deb)
if (( ${#packages[@]} != 1 )); then
  echo "Expected one Debian package, found ${#packages[@]}." >&2
  exit 1
fi
sha256sum "${packages[0]}"
sudo apt-get install "./${packages[0]}"
echo 'Open Pusthakam from the application menu, or run pusthakam.'
