#!/usr/bin/env bash
# Prepare the optional in-browser language service. Keep the native build outside dist.
set -euo pipefail
root="$PWD"
cache="$root/node_modules/.cache"
out="$cache/oser-ra-v1"
rev=f114e02b9b746070e18c3ae185b667e90f82dc3b
if [[ -f "$out/analyzer.js" ]]; then exit 0; fi
mkdir -p "$cache" "$out"
if [[ ! -d "$cache/ra-src/.git" ]]; then
  git clone --no-checkout https://github.com/CGMossa/rust-analyzer-wasm.git "$cache/ra-src"
fi
cd "$cache/ra-src"
if [[ "$(git rev-parse HEAD)" != "$rev" || ! -f prepare.sh ]]; then git checkout --detach "$rev"; fi
git submodule update --init --depth 1
bash prepare.sh
if ! git apply --reverse --check "$root/lab/rust/analyzer.patch" 2>/dev/null; then
  git apply "$root/lab/rust/analyzer.patch"
fi
# Rust 1.100 makes re-exporting a private extern crate a hard error.
python3 - <<'PY'
from pathlib import Path
p = Path("vendor/rust-analyzer/crates/hir-def/src/lib.rs")
p.write_text(p.read_text().replace("\nextern crate ra_ap_rustc_abi as rustc_abi;", "\npub extern crate ra_ap_rustc_abi as rustc_abi;"))
PY
export PATH="$HOME/.cargo/bin:$PATH" RUSTUP_TOOLCHAIN=stable CARGO_PROFILE_RELEASE_OPT_LEVEL=s
bindgen=wasm-bindgen
if [[ -x ./wasm-bindgen ]]; then bindgen=./wasm-bindgen; fi
if [[ "$("$bindgen" --version 2>/dev/null || true)" != "wasm-bindgen 0.2.120" ]]; then
  cargo install --root "$cache/bindgen" --locked wasm-bindgen-cli --version 0.2.120
  bindgen="$cache/bindgen/bin/wasm-bindgen"
fi
cargo build --locked --release --manifest-path ra-wasm/Cargo.toml --target wasm32-unknown-unknown --jobs 5
"$bindgen" --target web --out-dir ra-wasm/pkg --out-name analyzer ra-wasm/target/wasm32-unknown-unknown/release/wasm_demo.wasm
if [[ ! -f www/fake_alloc.rs || ! -f www/fake_std.rs || ! -f www/fake_core.rs ]]; then
  cargo build --locked --release --manifest-path rust-pack/Cargo.toml
  curl -fsSL --retry 2 https://static.rust-lang.org/dist/2026-04-16/rust-src-1.95.0.tar.xz > rust-src.tar.xz
  echo '67b09138c8db96afc4bbfc69ea771ac9a091fd777698acb43f6dfd9fb7dea363  rust-src.tar.xz' | shasum -a 256 -c -
  tar xf rust-src.tar.xz
  # Limit rust-pack's sysroot discovery to this specific library release.
  mkdir -p local-bin
  printf '%s\n' '#!/bin/sh' 'echo "$PWD/rust-src-1.95.0/rust-src"' >local-bin/rustc
  chmod +x local-bin/rustc
  PATH="$PWD/local-bin:$PATH" rust-pack/target/release/rust-pack
fi
gzip -9nc ra-wasm/pkg/analyzer_bg.wasm > "$out/engine.bin"
for lib in core alloc std; do gzip -9nc "www/fake_$lib.rs" > "$out/$lib.bin"; done
cp vendor/rust-analyzer/LICENSE-MIT "$out/LICENSE-MIT.txt"
cp vendor/rust-analyzer/LICENSE-APACHE "$out/LICENSE-APACHE.txt"
cp ra-wasm/pkg/analyzer.js "$out/analyzer.js"
